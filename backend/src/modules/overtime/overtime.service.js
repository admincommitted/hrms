// Overtime (OT) requests, approvals, rejections and the OT report, on the att_overtime table:
//   ot_id, emp_id, ot_date, ot_mins, ot_amount, ot_type, status, req_remarks, approved_by, approved_at,
//   paid_in_month, paid_in_year, created_at
// The API keeps its fields: id, ot_hours (= ot_mins / 60), reason (= req_remarks), requested_on, approved_on and a
// status of Pending / Approved / Rejected (stored as PENDING / APPROVED / REJECTED).
// OT amount = (basic salary / (working days * shift hours)) * OT hours * rate (1.5 normal, 1.75 weekend, 2 holiday)
import { sql, getPool } from '../../config/db.js';

const WORKING_DAYS = 26;
const DEFAULT_SHIFT_HOURS = 8;
const MAX_OT_HOURS = 12;
const REASON_MAX_LENGTH = 400;
const REMARKS_MAX_LENGTH = 300;
const RATE = { NORMAL: 1.5, WEEKEND: 1.75, HOLIDAY: 2.0 };

/** A failure the controller answers with its status and message (400, 404). */
export class OvertimeError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** OT amount from the basic monthly salary, the standard working days / shift hours, the OT hours and the rate. */
function calcOTAmount(basicSalary, workingDays = WORKING_DAYS, shiftHours = DEFAULT_SHIFT_HOURS, otHours, multiplier = RATE.NORMAL) {
  const hourlyRate = basicSalary / (workingDays * shiftHours);
  return parseFloat((hourlyRate * otHours * multiplier).toFixed(2));
}

// Pending / Approved / Rejected for the screens, PENDING / APPROVED / REJECTED in the table
const STORED_STATUS = { PENDING: 'PENDING', APPROVED: 'APPROVED', REJECTED: 'REJECTED' };
const storedStatus = (status) => STORED_STATUS[String(status || '').toUpperCase()] || null;
const SHOWN_STATUS_SQL = `CASE ot.status WHEN 'PENDING' THEN 'Pending' WHEN 'APPROVED' THEN 'Approved'
                               WHEN 'REJECTED' THEN 'Rejected' ELSE ot.status END`;
const SHOWN_TYPE_SQL = `CASE ot.ot_type WHEN 'NORMAL' THEN 'Normal' WHEN 'WEEKEND' THEN 'Weekend'
                             WHEN 'HOLIDAY' THEN 'Holiday' ELSE ot.ot_type END`;

// the columns of an OT row as the API gives them
const OT_COLUMNS = `
        ot.ot_id                               AS id,
        ot.emp_id,
        ot.ot_date,
        CAST(ot.ot_mins / 60.0 AS DECIMAL(6,2)) AS ot_hours,
        ot.ot_amount,
        ${SHOWN_TYPE_SQL}                      AS ot_type,
        ot.req_remarks                         AS reason,
        ${SHOWN_STATUS_SQL}                    AS status,
        ot.created_at                          AS requested_on,
        ot.approved_by,
        ot.approved_at                         AS approved_on`;

export const empIdOf = (user) => user.emp_id || user.empId || null;

// a remark of the approver is kept with the request's text ("... | Approved: ok")
const withRemark = (verb) => `CASE WHEN @remarks IS NULL OR @remarks = '' THEN req_remarks
                                   ELSE LEFT(CONCAT(req_remarks, ' | ${verb}: ', @remarks), 400) END`;

/** All OT requests: { status, emp_id, from_date, to_date, dept_id } filters. */
export async function listAllOT({ status, emp_id, from_date, to_date, dept_id }) {
  const pool = await getPool();
  const request = pool.request();

  const filters = [];
  if (status) { request.input('status', sql.VarChar(15), storedStatus(status) || status); filters.push('ot.status = @status'); }
  if (emp_id) { request.input('empId', sql.Int, parseInt(emp_id, 10)); filters.push('ot.emp_id = @empId'); }
  if (from_date) { request.input('fromDate', sql.Date, new Date(from_date)); filters.push('ot.ot_date >= @fromDate'); }
  if (to_date) { request.input('toDate', sql.Date, new Date(to_date)); filters.push('ot.ot_date <= @toDate'); }
  if (dept_id) { request.input('deptId', sql.Int, parseInt(dept_id, 10)); filters.push('e.dept_id = @deptId'); }

  const where = filters.length ? 'WHERE ' + filters.join(' AND ') : '';

  const result = await request.query(`
      SELECT ${OT_COLUMNS},
        e.full_name AS emp_name,
        d.dept_name
      FROM att_overtime ot
      JOIN emp_master e ON e.emp_id = ot.emp_id
      LEFT JOIN mst_departments d ON d.dept_id = e.dept_id
      ${where}
      ORDER BY ot.created_at DESC
    `);

  return result.recordset;
}

/** An employee's own OT records: { month, year, status } filters. */
export async function getMyOT(empId, { month, year, status }) {
  const pool = await getPool();
  const request = pool.request().input('empId', sql.Int, empId);

  const filters = ['ot.emp_id = @empId'];
  if (month) { request.input('month', sql.Int, parseInt(month, 10)); filters.push('MONTH(ot.ot_date) = @month'); }
  if (year) { request.input('year', sql.Int, parseInt(year, 10)); filters.push('YEAR(ot.ot_date) = @year'); }
  if (status) { request.input('status', sql.VarChar(15), storedStatus(status) || status); filters.push('ot.status = @status'); }

  const result = await request.query(`
      SELECT ${OT_COLUMNS}
      FROM att_overtime ot
      WHERE ${filters.join(' AND ')}
      ORDER BY ot.ot_date DESC
    `);

  return result.recordset;
}

/** The OT amount estimate from the employee's current basic salary and shift hours (0 without a salary). */
async function estimateOTAmount(pool, empId, hours, type) {
  const salRes = await pool.request()
    .input('empId', sql.Int, empId)
    .query(`
        SELECT TOP 1 ISNULL(ss.basic, 0) AS basic_salary, ISNULL(s.shift_hours, 8) AS shift_hours
        FROM emp_master e
        LEFT JOIN emp_salary_structure ss ON ss.emp_id = e.emp_id AND ss.effective_to IS NULL
        LEFT JOIN mst_shifts s ON s.shift_id = e.shift_id
        WHERE e.emp_id = @empId
        ORDER BY ss.effective_from DESC
      `);
  const basicSalary = parseFloat(salRes.recordset[0]?.basic_salary || 0);
  const shiftHours = parseFloat(salRes.recordset[0]?.shift_hours || DEFAULT_SHIFT_HOURS) || DEFAULT_SHIFT_HOURS;
  return basicSalary > 0 ? calcOTAmount(basicSalary, WORKING_DAYS, shiftHours, hours, RATE[type]) : 0;
}

async function hasOpenRequestOn(pool, empId, otDate) {
  const dupCheck = await pool.request()
    .input('empId', sql.Int, empId)
    .input('otDate', sql.Date, new Date(otDate))
    .query(`
        SELECT COUNT(1) AS cnt FROM att_overtime
        WHERE emp_id = @empId AND ot_date = @otDate AND status IN ('PENDING', 'APPROVED')
      `);
  return dupCheck.recordset[0].cnt > 0;
}

/**
 * An employee requests OT approval: { ot_date, ot_hours, ot_type ('Normal' | 'Holiday' | 'Weekend'), reason }.
 * Returns the answer's data: { id, ot_hours, ot_amount, ot_type }.
 */
export async function requestOT(empId, { ot_date, ot_hours, ot_type = 'Normal', reason }) {
  const hours = parseFloat(ot_hours);

  if (!empId) throw new OvertimeError(400, 'Your login is not linked to an employee');
  if (!ot_date || !hours || !reason) throw new OvertimeError(400, 'ot_date, ot_hours and reason are required');
  if (hours <= 0 || hours > MAX_OT_HOURS) throw new OvertimeError(400, 'ot_hours must be between 0 and 12');
  const type = String(ot_type).toUpperCase();
  if (!RATE[type]) throw new OvertimeError(400, "ot_type must be 'Normal', 'Weekend' or 'Holiday'");

  const pool = await getPool();

  const otAmount = await estimateOTAmount(pool, empId, hours, type);

  if (await hasOpenRequestOn(pool, empId, ot_date)) {
    throw new OvertimeError(400, 'OT request already exists for this date');
  }

  const insertRes = await pool.request()
    .input('empId', sql.Int, empId)
    .input('otDate', sql.Date, new Date(ot_date))
    .input('otMins', sql.Int, Math.round(hours * 60))
    .input('otAmount', sql.Decimal(9, 2), otAmount)
    .input('otType', sql.VarChar(15), type)
    .input('reason', sql.NVarChar(400), String(reason).slice(0, REASON_MAX_LENGTH))
    .query(`
        INSERT INTO att_overtime (emp_id, ot_date, ot_mins, ot_amount, ot_type, status, req_remarks, created_at)
        OUTPUT INSERTED.ot_id
        VALUES (@empId, @otDate, @otMins, @otAmount, @otType, 'PENDING', @reason, GETDATE())
      `);

  return { id: insertRes.recordset[0].ot_id, ot_hours: hours, ot_amount: otAmount, ot_type };
}

/**
 * Approve / reject: only a PENDING request changes (two approvers at once: the second one is told).
 *   newStatus: APPROVED | REJECTED, verb: Approved | Rejected (also written into the remark). Returns the id.
 */
export async function decideOT(idText, { remarks = '' }, user, newStatus, verb) {
  const id = parseInt(idText, 10);
  const pool = await getPool();

  const otRes = await pool.request().input('id', sql.Int, id).query('SELECT status FROM att_overtime WHERE ot_id = @id');
  if (!otRes.recordset.length) throw new OvertimeError(404, 'OT request not found');
  if (otRes.recordset[0].status !== 'PENDING') {
    throw new OvertimeError(400, `OT request is already '${otRes.recordset[0].status}'`);
  }

  const update = await pool.request()
    .input('id', sql.Int, id)
    .input('status', sql.VarChar(15), newStatus)
    .input('approvedBy', sql.Int, user.userId || null)
    .input('remarks', sql.NVarChar(300), String(remarks || '').slice(0, REMARKS_MAX_LENGTH))
    .query(`
      UPDATE att_overtime
      SET status = @status, approved_by = @approvedBy, approved_at = GETDATE(), req_remarks = ${withRemark(verb)}
      WHERE ot_id = @id AND status = 'PENDING'
    `);
  if (!update.rowsAffected[0]) throw new OvertimeError(400, 'OT request was decided by someone else just now');
  return id;
}

/** Approved OT per employee (hours by type and amount) for { month, year, dept_id }, with the totals. */
export async function getOTReport({ month, year, dept_id }) {
  const pool = await getPool();
  const request = pool.request();

  const filters = ["ot.status = 'APPROVED'"];
  if (month) { request.input('month', sql.Int, parseInt(month, 10)); filters.push('MONTH(ot.ot_date) = @month'); }
  if (year) { request.input('year', sql.Int, parseInt(year, 10)); filters.push('YEAR(ot.ot_date) = @year'); }
  if (dept_id) { request.input('deptId', sql.Int, parseInt(dept_id, 10)); filters.push('e.dept_id = @deptId'); }

  const result = await request.query(`
      SELECT
        e.emp_id,
        e.full_name           AS emp_name,
        d.dept_name,
        COUNT(ot.ot_id)       AS ot_sessions,
        CAST(SUM(ot.ot_mins) / 60.0 AS DECIMAL(8,2)) AS total_ot_hours,
        SUM(ot.ot_amount)     AS total_ot_amount,
        CAST(SUM(CASE WHEN ot.ot_type IN ('NORMAL', 'AUTO') THEN ot.ot_mins ELSE 0 END) / 60.0 AS DECIMAL(8,2)) AS normal_ot_hours,
        CAST(SUM(CASE WHEN ot.ot_type = 'HOLIDAY' THEN ot.ot_mins ELSE 0 END) / 60.0 AS DECIMAL(8,2))           AS holiday_ot_hours,
        CAST(SUM(CASE WHEN ot.ot_type = 'WEEKEND' THEN ot.ot_mins ELSE 0 END) / 60.0 AS DECIMAL(8,2))           AS weekend_ot_hours
      FROM att_overtime ot
      JOIN emp_master e ON e.emp_id = ot.emp_id
      LEFT JOIN mst_departments d ON d.dept_id = e.dept_id
      WHERE ${filters.join(' AND ')}
      GROUP BY e.emp_id, e.full_name, d.dept_name
      ORDER BY total_ot_amount DESC
    `);

  const totals = result.recordset.reduce((acc, row) => {
    acc.total_ot_hours = parseFloat((acc.total_ot_hours + Number(row.total_ot_hours || 0)).toFixed(2));
    acc.total_ot_amount = parseFloat((acc.total_ot_amount + Number(row.total_ot_amount || 0)).toFixed(2));
    return acc;
  }, { total_ot_hours: 0, total_ot_amount: 0 });

  return { records: result.recordset, totals };
}
