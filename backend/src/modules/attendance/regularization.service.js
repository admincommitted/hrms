// Regularization workflow: an employee asks to correct a day's IN / OUT time, HR approves or rejects it; an approval
// rewrites the day in att_daily.
import { sql, getPool } from '../../config/db.js';
import { helpers } from '../../utils/index.js';
import {
  AttendanceError, getMonthBounds, hrEmployeeIds, parseMonthYear, sendNotification, timeText,
} from './attendance.helpers.js';
import { saveDailyRecord } from './dailyRecord.service.js';

const { localYMD } = helpers;

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;
const TEXT_MAX_LENGTH = 300;
const ACTIONS = ['APPROVE', 'REJECT'];

// the columns of a request as the screens read them (older names kept as aliases)
const REGULARIZATION_COLUMNS = `
          r.reg_id                       AS id,
          r.emp_id,
          r.att_date                     AS reg_date,
          r.req_type,
          CONVERT(VARCHAR(8), r.original_in, 108)   AS original_in,
          CONVERT(VARCHAR(8), r.original_out, 108)  AS original_out,
          CONVERT(VARCHAR(8), r.requested_in, 108)  AS requested_in,
          CONVERT(VARCHAR(8), r.requested_out, 108) AS requested_out,
          r.reason,
          r.status,
          r.approved_by                  AS action_by,
          COALESCE(he.full_name, u.username) AS action_by_name,
          r.action_date                  AS action_at,
          r.rejection_reason             AS hr_remarks,
          r.applied_on                   AS created_at`;
const REGULARIZATION_APPROVER_JOINS = `
        LEFT JOIN sys_users  u  ON u.user_id  = r.approved_by
        LEFT JOIN emp_master he ON he.emp_id  = u.emp_id`;

const employeeIdOf = (user) => user.emp_id || user.empId;

/**
 * HR list of regularization requests (default: PENDING; 'ALL' for every status).
 *   filters: { status, deptId, empId, page, limit } as the query gives them
 */
export async function listRegularizations(filters) {
  const pool = await getPool();
  const status = String(filters.status || 'PENDING').toUpperCase();
  const deptId = parseInt(filters.deptId, 10) || null;
  const empId = parseInt(filters.empId, 10) || null;
  const page = Math.max(1, parseInt(filters.page, 10) || 1);
  const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(filters.limit, 10) || DEFAULT_PAGE_SIZE));
  const offset = (page - 1) * limit;

  const result = await pool.request()
    .input('status', sql.VarChar(15), status)
    .input('deptId', sql.Int, deptId)
    .input('empId', sql.Int, empId)
    .input('offset', sql.Int, offset)
    .input('limit', sql.Int, limit)
    .query(`
        SELECT ${REGULARIZATION_COLUMNS},
          e.emp_code,
          e.full_name,
          d.dept_name,
          -- Current att_daily row for reference
          CONVERT(VARCHAR(8), ad.punch_in, 108)  AS current_in,
          CONVERT(VARCHAR(8), ad.punch_out, 108) AS current_out,
          ad.att_status AS current_status
        FROM att_regularization r
        INNER JOIN emp_master      e  ON e.emp_id  = r.emp_id
        LEFT  JOIN mst_departments d  ON d.dept_id = e.dept_id
        ${REGULARIZATION_APPROVER_JOINS}
        LEFT  JOIN att_daily       ad ON ad.emp_id = r.emp_id AND ad.att_date = r.att_date
        WHERE (@status = 'ALL' OR r.status = @status)
          AND (@deptId IS NULL OR e.dept_id = @deptId)
          AND (@empId  IS NULL OR r.emp_id  = @empId)
        ORDER BY r.applied_on DESC
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

  return { rows: result.recordset, page, limit };
}

/** The signed-in employee's own requests of a month (none when the login has no employee). */
export async function listMyRegularizations(user, period) {
  const pool = await getPool();
  const empId = employeeIdOf(user);
  if (!empId) return [];
  const { month, year } = parseMonthYear(period);
  const { firstDay, lastDay } = getMonthBounds(year, month);

  const result = await pool.request()
    .input('empId', sql.Int, empId)
    .input('fromDate', sql.Date, firstDay)
    .input('toDate', sql.Date, lastDay)
    .query(`
        SELECT ${REGULARIZATION_COLUMNS}
        FROM att_regularization r
        ${REGULARIZATION_APPROVER_JOINS}
        WHERE r.emp_id   = @empId
          AND r.att_date BETWEEN @fromDate AND @toDate
        ORDER BY r.att_date DESC
      `);

  return result.recordset;
}

async function hasPendingRequest(pool, empId, date) {
  const dupCheck = await pool.request()
    .input('empId', sql.Int, empId)
    .input('date', sql.Date, date)
    .query(`
        SELECT reg_id FROM att_regularization
        WHERE emp_id = @empId AND att_date = @date AND status = 'PENDING'
      `);
  return dupCheck.recordset.length > 0;
}

async function notifyHrOfRequest(pool, regId, date) {
  const notifyMsg = `New regularization request (ID: ${regId}) submitted for ${date}`;
  for (const hrEmpId of await hrEmployeeIds(pool)) {
    await sendNotification(pool, { toEmpId: hrEmpId, type: 'REGULARIZATION_REQUEST', message: notifyMsg, refId: regId });
  }
}

/**
 * An employee asks for a regularization: { date, requestedIn?, requestedOut?, reason }. The request keeps the
 * punches the day has now. Returns the new request id.
 */
export async function submitRegularization(user, { date, requestedIn, requestedOut, reason }) {
  const pool = await getPool();
  const empId = employeeIdOf(user);

  if (!empId) throw new AttendanceError(400, 'Your login is not linked to an employee');
  if (!date) throw new AttendanceError(400, 'date is required');
  if (!reason) throw new AttendanceError(400, 'reason is required');
  const inTime = timeText(requestedIn);
  const outTime = timeText(requestedOut);
  if (!inTime && !outTime) {
    throw new AttendanceError(400, 'At least one of requestedIn or requestedOut is required');
  }

  if (await hasPendingRequest(pool, empId, date)) {
    throw new AttendanceError(409, 'A pending regularization request already exists for this date');
  }

  const insertResult = await pool.request()
    .input('empId', sql.Int, empId)
    .input('regDate', sql.Date, date)
    .input('reqType', sql.VarChar(20), inTime && outTime ? 'BOTH' : inTime ? 'IN' : 'OUT')
    .input('requestedIn', sql.VarChar(8), inTime)
    .input('requestedOut', sql.VarChar(8), outTime)
    .input('reason', sql.NVarChar(300), String(reason).slice(0, TEXT_MAX_LENGTH))
    .query(`
        INSERT INTO att_regularization
          (emp_id, att_date, req_type, original_in, original_out, requested_in, requested_out, reason, status, applied_on)
        OUTPUT INSERTED.reg_id
        SELECT @empId, @regDate, @reqType, ad.punch_in, ad.punch_out,
               CAST(@requestedIn AS TIME), CAST(@requestedOut AS TIME), @reason, 'PENDING', GETDATE()
        FROM (SELECT 1 AS one) x
        LEFT JOIN att_daily ad ON ad.emp_id = @empId AND ad.att_date = @regDate
      `);

  const regId = insertResult.recordset[0].reg_id;
  await notifyHrOfRequest(pool, regId, date);
  return regId;
}

async function loadRegularization(pool, regId) {
  const regResult = await pool.request()
    .input('regId', sql.Int, regId)
    .query(`
        SELECT reg_id, emp_id, att_date, status,
               CONVERT(VARCHAR(8), original_in, 108)   AS original_in,
               CONVERT(VARCHAR(8), original_out, 108)  AS original_out,
               CONVERT(VARCHAR(8), requested_in, 108)  AS requested_in,
               CONVERT(VARCHAR(8), requested_out, 108) AS requested_out
        FROM att_regularization
        WHERE reg_id = @regId
      `);
  return regResult.recordset[0] || null;
}

/** Saves the decision; false when the request is no longer PENDING (two HR users at once). */
async function saveDecision(pool, regId, newStatus, userId, remarks) {
  const update = await pool.request()
    .input('regId', sql.Int, regId)
    .input('status', sql.VarChar(15), newStatus)
    .input('actionBy', sql.Int, userId || null)
    .input('hrRemarks', sql.NVarChar(300), remarks ? String(remarks).slice(0, TEXT_MAX_LENGTH) : null)
    .query(`
        UPDATE att_regularization
        SET status           = @status,
            approved_by      = @actionBy,
            action_date      = GETDATE(),
            rejection_reason = @hrRemarks
        WHERE reg_id = @regId AND status = 'PENDING'
      `);
  return !!update.rowsAffected[0];
}

/** The approved request's times go to att_daily (a time not asked for stays as the day has it). */
async function applyApprovedTimes(pool, reg, attDate, userId) {
  // the day's times now: what att_daily has, else what the request found
  const current = await pool.request()
    .input('empId', sql.Int, reg.emp_id).input('attDate', sql.Date, attDate)
    .query(`SELECT CONVERT(VARCHAR(8), punch_in, 108) AS punch_in, CONVERT(VARCHAR(8), punch_out, 108) AS punch_out
                FROM att_daily WHERE emp_id = @empId AND att_date = @attDate`);
  const day = current.recordset[0] || {};
  await saveDailyRecord(
    pool, reg.emp_id, attDate,
    reg.requested_in || day.punch_in || reg.original_in || null,
    reg.requested_out || day.punch_out || reg.original_out || null,
    { regularized: true, updatedBy: userId },
  );
}

/**
 * HR approves or rejects a request: { action: APPROVE | REJECT, remarks }. On approval the day in att_daily gets the
 * requested times and its worked / late / OT minutes and status again; the employee is notified.
 * Returns { regId, newStatus }.
 */
export async function decideRegularization(regIdText, { action, remarks }, user) {
  const pool = await getPool();
  const regId = parseInt(regIdText, 10);

  if (!regId) throw new AttendanceError(400, 'Invalid regularization ID');
  if (!ACTIONS.includes((action || '').toUpperCase())) {
    throw new AttendanceError(400, 'action must be APPROVE or REJECT');
  }

  const newStatus = action.toUpperCase() === 'APPROVE' ? 'APPROVED' : 'REJECTED';

  const reg = await loadRegularization(pool, regId);
  if (!reg) throw new AttendanceError(404, 'Regularization request not found');
  if (reg.status !== 'PENDING') throw new AttendanceError(409, `Request is already ${reg.status}`);

  if (!(await saveDecision(pool, regId, newStatus, user.userId, remarks))) {
    throw new AttendanceError(409, 'Request was decided by someone else just now');
  }

  const attDate = localYMD(reg.att_date);
  if (newStatus === 'APPROVED') await applyApprovedTimes(pool, reg, attDate, user.userId);

  await sendNotification(pool, {
    toEmpId: reg.emp_id,
    type: 'REGULARIZATION_UPDATE',
    message: `Your regularization request for ${attDate} has been ${newStatus}. ${remarks || ''}`.trim(),
    refId: regId,
  });

  return { regId, newStatus };
}
