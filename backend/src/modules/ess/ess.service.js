// Employee self-service: everything works on the signed-in employee (req.user.emp_id) – employees see only their
// own data. Dashboard, attendance + web punch, leave balance + leave request, announcements, grievances,
// notifications, profile, payslips, letters, advances, appraisals and the employee's team.
import { sql, getPool } from '../../config/db.js';
import { helpers } from '../../utils/index.js';

const { localYMD } = helpers;

/** An answer the controller sends as it is: `status` + { success: false, message, ...extra }. */
const failure = (status, message, extra = { data: null }) => Object.assign(new Error(message), { status, extra, isAnswer: true });

/** Haversine distance in metres. */
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // metres
  const phi1 = lat1 * Math.PI / 180;
  const phi2 = lat2 * Math.PI / 180;
  const deltaPhi = (lat2 - lat1) * Math.PI / 180;
  const deltaLambda = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) + Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** Days from start to end (both included) without Sundays. */
function countWorkingDays(startDate, endDate) {
  let count = 0;
  const cur = new Date(startDate);
  const end = new Date(endDate);
  while (cur <= end) {
    if (cur.getDay() !== 0) count++; // exclude Sundays
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

/** GET /dashboard – today's attendance row of the employee (or null). */
export async function getDashboard(empId) {
  const pool = await getPool();
  const dateStr = localYMD(new Date());

  const attRes = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .input('today', sql.Date, dateStr)
    .query("SELECT punch_in, punch_out, att_status FROM att_daily WHERE emp_id = @empId AND att_date = @today");

  return { today_attendance: attRes.recordset.length > 0 ? attRes.recordset[0] : null };
}

/** GET /attendance?month=&year= (default: this month) – the days of the month and a count per status. */
export async function getAttendance(empId, { month = new Date().getMonth() + 1, year = new Date().getFullYear() }) {
  const pool = await getPool();

  const result = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .input('month', sql.Int, parseInt(month))
    .input('year', sql.Int, parseInt(year))
    .query(`
        SELECT
          att_date,
          att_status,
          punch_in,
          punch_out,
          worked_mins,
          late_mins,
          early_exit_mins,
          remarks
        FROM att_daily
        WHERE emp_id = @empId
          AND MONTH(att_date) = @month
          AND YEAR(att_date)  = @year
        ORDER BY att_date
      `);

  const summary = result.recordset.reduce((acc, r) => {
    acc[r.att_status] = (acc[r.att_status] || 0) + 1;
    return acc;
  }, {});

  return { records: result.recordset, summary };
}

/** GET /leave-balance – the employee's leave balances of this year. */
export async function getLeaveBalance(empId) {
  const year = new Date().getFullYear();
  const pool = await getPool();

  const result = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .input('year', sql.Int, year)
    .query(`
        SELECT
          lt.leave_name,
          lt.leave_code,
          lb.opening_bal,
          lb.credited,
          lb.availed,
          lb.encashed,
          lb.lapsed,
          lb.closing_bal AS balance_days
        FROM leave_balance lb
        JOIN mst_leave_types lt ON lt.leave_type_id = lb.leave_type_id
        WHERE lb.emp_id = @empId AND lb.year = @year
        ORDER BY lt.leave_name
      `);

  return result.recordset;
}

/**
 * POST /leave – a leave request (status Pending) after the balance and overlap checks.
 * Body: { leave_type_id, from_date, to_date, reason }. Returns { request_id, no_of_days }.
 */
export async function applyLeave(empId, { leave_type_id, from_date, to_date, reason }) {
  if (!leave_type_id || !from_date || !to_date || !reason) {
    throw failure(400, 'leave_type_id, from_date, to_date and reason are required');
  }

  const fd = new Date(from_date);
  const td = new Date(to_date);
  if (fd > td) throw failure(400, 'from_date cannot be after to_date');

  const no_of_days = countWorkingDays(fd, td);
  if (no_of_days <= 0) throw failure(400, 'No working days in selected range');

  const pool = await getPool();

  const balRes = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .input('leaveTypeId', sql.Int, leave_type_id)
    .input('year', sql.Int, fd.getFullYear())
    .query(`
        SELECT closing_bal AS balance
        FROM leave_balance
        WHERE emp_id = @empId AND leave_type_id = @leaveTypeId AND year = @year
      `);

  if (!balRes.recordset.length || balRes.recordset[0].balance < no_of_days) throw failure(400, 'Insufficient leave balance');

  const overlapRes = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .input('fromDate', sql.Date, fd)
    .input('toDate', sql.Date, td)
    .query(`
        SELECT COUNT(1) AS cnt FROM leave_requests
        WHERE emp_id = @empId
          AND status IN ('Pending', 'Approved')
          AND NOT (to_date < @fromDate OR from_date > @toDate)
      `);

  if (overlapRes.recordset[0].cnt > 0) throw failure(400, 'Overlapping leave request already exists');

  const insertRes = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .input('leaveTypeId', sql.Int, leave_type_id)
    .input('fromDate', sql.Date, fd)
    .input('toDate', sql.Date, td)
    .input('noDays', sql.Decimal(5, 1), no_of_days)
    .input('reason', sql.NVarChar(500), reason)
    .query(`
        INSERT INTO leave_requests (emp_id, leave_type_id, from_date, to_date, total_days, reason, status, applied_on)
        OUTPUT INSERTED.id
        VALUES (@empId, @leaveTypeId, @fromDate, @toDate, @noDays, @reason, 'Pending', GETDATE())
      `);

  return { request_id: insertRes.recordset[0].id, no_of_days };
}

/** GET /announcements?limit= (default 10) – the active company announcements, newest first. */
export async function getAnnouncements({ limit = 10 }) {
  const pool = await getPool();

  const result = await pool.request()
    .input('limit', sql.Int, parseInt(limit))
    .query(`
        SELECT TOP (@limit)
          ann_id as id,
          title,
          body as content,
          ann_type,
          valid_from,
          valid_to,
          created_at,
          is_active
        FROM ess_announcements
        WHERE is_active = 1
          AND (valid_to IS NULL OR valid_to >= GETDATE())
        ORDER BY created_at DESC
      `);

  return result.recordset;
}

/** POST /grievance – body: { category, subject, description }. Returns the new grievance id. */
export async function raiseGrievance(empId, { category, subject, description }) {
  if (!category || !subject || !description) throw failure(400, 'category, subject and description are required');

  const pool = await getPool();

  const result = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .input('category', sql.NVarChar(100), category)
    .input('subject', sql.NVarChar(200), subject)
    .input('description', sql.NVarChar(sql.MAX), description)
    .query(`
        INSERT INTO grievances (emp_id, category, subject, description, status, raised_on)
        OUTPUT INSERTED.id
        VALUES (@empId, @category, @subject, @description, 'Open', GETDATE())
      `);

  return result.recordset[0].id;
}

/** GET /grievances – the employee's own grievances, newest first. */
export async function getMyGrievances(empId) {
  const pool = await getPool();

  const result = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .query(`
        SELECT
          id,
          category,
          subject,
          status,
          raised_on,
          resolved_on,
          hr_response
        FROM grievances
        WHERE emp_id = @empId
        ORDER BY raised_on DESC
      `);

  return result.recordset;
}

/** GET /notifications?unread_only= (default 'true') – { count, notifications }, newest first. */
export async function getNotifications(empId, { unread_only = 'true' }) {
  const pool = await getPool();
  const request = pool.request().input('empId', sql.NVarChar, empId);

  const unreadFilter = unread_only === 'true' ? 'AND is_read = 0' : '';

  const result = await request.query(`
      SELECT
        id,
        title,
        message,
        notification_type,
        is_read,
        created_on,
        read_on
      FROM notifications
      WHERE emp_id = @empId ${unreadFilter}
      ORDER BY created_on DESC
    `);

  return { count: result.recordset.length, notifications: result.recordset };
}

/**
 * PUT /notifications/read – body: { ids: [1, 2, 3] } marks those as read; without ids every unread one.
 * Returns the answer message.
 */
export async function markNotificationsRead(empId, { ids }) {
  const pool = await getPool();

  if (ids && Array.isArray(ids) && ids.length > 0) {
    // Build parameterized IN list safely
    const params = ids.map((id, i) => `@id${i}`).join(',');
    const request = pool.request().input('empId', sql.NVarChar, empId);
    ids.forEach((id, i) => request.input(`id${i}`, sql.Int, parseInt(id)));

    await request.query(`
        UPDATE notifications
        SET is_read = 1, read_on = GETDATE()
        WHERE emp_id = @empId AND id IN (${params}) AND is_read = 0
      `);

    return `${ids.length} notification(s) marked as read`;
  }

  await pool.request()
    .input('empId', sql.NVarChar, empId)
    .query(`UPDATE notifications SET is_read = 1, read_on = GETDATE() WHERE emp_id = @empId AND is_read = 0`);

  return 'All notifications marked as read';
}

// ── Web punch ────────────────────────────────────────────────────────────────

async function biometricSettings(pool) {
  const settingsRes = await pool.request().query("SELECT [key], value FROM AppSettings WHERE [group] = 'biometrics'");
  const settings = {};
  settingsRes.recordset.forEach((r) => { settings[r.key] = r.value; });
  return settings;
}

/** With the geofence on (BIO_GEO_FENCE = 1) the punch needs a location within BIO_GEO_RADIUS metres of the office. */
function checkGeofence(settings, lat, lng) {
  if (settings.BIO_GEO_FENCE !== '1') return;
  if (!lat || !lng) throw failure(400, 'Location access is required for punching');
  const officeLat = parseFloat(settings.BIO_GEO_LAT);
  const officeLng = parseFloat(settings.BIO_GEO_LNG);
  const radius = parseFloat(settings.BIO_GEO_RADIUS);
  const dist = getDistance(parseFloat(lat), parseFloat(lng), officeLat, officeLng);
  if (dist > radius) {
    throw failure(400, 'You are outside the office geofence. Distance: ' + Math.round(dist) + 'm (Allowed: ' + radius + 'm)');
  }
}

/** Every punch is logged in att_raw_punches; a failure there is only logged. */
async function saveRawPunch(pool, empCode, now) {
  try {
    await pool.request()
      .input('empCode', sql.VarChar, empCode)
      .input('punchTime', sql.DateTime, now)
      .input('punchType', sql.VarChar, 'MANUAL_WEB')
      .query('INSERT INTO att_raw_punches (emp_code, punch_time, punch_type, is_processed, created_at) VALUES (@empCode, @punchTime, @punchType, 0, GETDATE())');
  } catch (rawErr) {
    // Non-fatal: log but continue
    console.error('[webPunch] raw punch insert error:', rawErr.message);
  }
}

/** 'Late' when the punch is after the shift start + grace (default 15 min), else 'Present'. */
async function firstPunchStatus(pool, empId, punchTimeInMins) {
  let status = 'Present';
  try {
    const shiftRes = await pool.request()
      .input('empId', sql.Int, empId)
      .query('SELECT s.in_time, s.grace_in_mins FROM emp_master e LEFT JOIN mst_shifts s ON e.shift_id = s.shift_id WHERE e.emp_id = @empId');

    if (shiftRes.recordset.length > 0 && shiftRes.recordset[0].in_time) {
      const shift = shiftRes.recordset[0];
      // Parse SQL time type (comes as "1900-01-01T04:30:00.000Z" or "09:30:00")
      const inTimeStr = typeof shift.in_time === 'string' ? shift.in_time : String(shift.in_time);
      const timeParts = inTimeStr.includes('T')
        ? [new Date(shift.in_time).getUTCHours(), new Date(shift.in_time).getUTCMinutes()]
        : inTimeStr.split(':').map(Number);
      const shiftStartMins = timeParts[0] * 60 + timeParts[1];
      const graceMins = parseInt(shift.grace_in_mins) || 15;
      if (punchTimeInMins > shiftStartMins + graceMins) status = 'Late';
    }
  } catch (shiftErr) {
    console.error('[webPunch] shift check error:', shiftErr.message);
  }
  return status;
}

/**
 * POST /punch – web clock with geofencing and late mark. Body: { lat, lng }. Returns { message, data } of the answer.
 * Multi-punch rule: the first punch of the day sets punch_in; every later punch updates punch_out (last punch wins)
 * and worked_mins (now - punch_in).
 */
export async function webPunch(empId, empCode, { lat, lng }) {
  const pool = await getPool();
  const now = new Date();

  // date of the punch in UTC (toISOString), time in server-local hours (kept as it was)
  const dateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const timeStr = hours + ':' + minutes + ':' + seconds; // HH:MM:SS
  const hhmm = timeStr.substring(0, 5);

  checkGeofence(await biometricSettings(pool), lat, lng);
  await saveRawPunch(pool, empCode, now);

  const attRes = await pool.request()
    .input('empId', sql.Int, empId)
    .input('attDate', sql.Date, dateStr)
    .query('SELECT att_id, punch_in, punch_out, att_status FROM att_daily WHERE emp_id = @empId AND att_date = @attDate');

  const punchTimeInMins = parseInt(hours) * 60 + parseInt(minutes);

  if (attRes.recordset.length === 0) {
    // first punch of the day: create the record with punch_in
    const status = await firstPunchStatus(pool, empId, punchTimeInMins);
    await pool.request()
      .input('empId', sql.Int, empId)
      .input('attDate', sql.Date, dateStr)
      .input('punchIn', sql.VarChar, timeStr)
      .input('status', sql.VarChar, status)
      .query('INSERT INTO att_daily (emp_id, att_date, punch_in, att_status, is_manual) VALUES (@empId, @attDate, @punchIn, @status, 1)');

    return {
      message: 'Punched IN' + (status === 'Late' ? ' (Late)' : '') + ' at ' + hhmm,
      data: { action: 'PUNCH_IN', time: hhmm, day_status: status, punch_in: hhmm, punch_out: null },
    };
  }

  const record = attRes.recordset[0];

  if (!record.punch_in) {
    // Edge case: record exists but no punch_in - set it
    await pool.request()
      .input('attId', sql.BigInt, record.att_id)
      .input('punchIn', sql.VarChar, timeStr)
      .query("UPDATE att_daily SET punch_in = @punchIn, att_status = 'Present', is_manual = 1 WHERE att_id = @attId");

    return {
      message: 'Punched IN at ' + hhmm,
      data: { action: 'PUNCH_IN', time: hhmm, punch_in: hhmm, punch_out: null },
    };
  }

  // worked minutes from punch_in to now (a Late status stays as set at punch_in)
  const inParts = String(record.punch_in).split(':').map(Number);
  const inMins = inParts[0] * 60 + inParts[1];
  let workedMins = punchTimeInMins - inMins;
  if (workedMins < 0) workedMins = 0;

  await pool.request()
    .input('attId', sql.BigInt, record.att_id)
    .input('punchOut', sql.VarChar, timeStr)
    .input('workedMins', sql.Int, workedMins)
    .query('UPDATE att_daily SET punch_out = @punchOut, worked_mins = @workedMins, updated_at = GETDATE() WHERE att_id = @attId');

  const workedHrs = Math.floor(workedMins / 60);
  const workedMin = workedMins % 60;

  return {
    message: 'Punch recorded at ' + hhmm + '. Total worked: ' + workedHrs + 'h ' + workedMin + 'm',
    data: {
      action: 'PUNCH_OUT',
      time: hhmm,
      punch_in: String(record.punch_in).substring(0, 5),
      punch_out: hhmm,
      worked_mins: workedMins,
      worked_display: workedHrs + 'h ' + workedMin + 'm',
    },
  };
}

// ── Profile, payslips, letters, advances, appraisals, team ───────────────────

/** GET /profile – the employee's emp_master row with department and designation names ({} when none). */
export async function getProfile(empId) {
  const pool = await getPool();
  const result = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .query("SELECT e.*, d.dept_name, des.desig_name FROM emp_master e LEFT JOIN mst_departments d ON e.dept_id = d.dept_id LEFT JOIN mst_designations des ON e.desig_id = des.desig_id WHERE e.emp_id = @empId");
  return result.recordset.length > 0 ? result.recordset[0] : {};
}

/**
 * GET /payslip/:month/:year – the approved / paid payslip with its items, or null.
 * month and year are read from the query string, not from the path (kept as it was).
 */
export async function getPayslip(empId, { month, year }) {
  const pool = await getPool();
  if (!month || !year) throw failure(400, 'Month and year are required', {});

  const result = await pool.request()
    .input('empId', sql.Int, parseInt(empId))
    .input('month', sql.Int, parseInt(month))
    .input('year', sql.Int, parseInt(year))
    .query(`
                SELECT pm.*, e.emp_code, e.first_name, e.last_name, d.dept_name, des.desig_name,
                       ess.gross_monthly, ess.basic as ess_basic, ess.hra as ess_hra
                FROM pay_monthly pm
                JOIN emp_master e ON pm.emp_id = e.emp_id
                LEFT JOIN mst_departments d ON e.dept_id = d.dept_id
                LEFT JOIN mst_designations des ON e.desig_id = des.desig_id
                LEFT JOIN emp_salary_structure ess ON e.emp_id = ess.emp_id AND ess.is_active = 1
                WHERE pm.emp_id = @empId AND pm.pay_month = @month AND pm.pay_year = @year AND pm.status IN ('Approved','Paid')
            `);

  if (result.recordset.length === 0) return null;

  const payslip = result.recordset[0];
  const items = await pool.request()
    .input('payrollId', sql.Int, payslip.payroll_id)
    .query("SELECT * FROM pay_items WHERE payroll_id = @payrollId");

  payslip.items = items.recordset;
  return payslip;
}

/** GET /payslips – every approved / paid payslip, newest first. */
export async function getPayslipHistory(empId) {
  const pool = await getPool();
  const result = await pool.request()
    .input('empId', sql.Int, parseInt(empId))
    .query(`SELECT pm.*, e.emp_code, e.first_name, e.last_name, d.dept_name, des.desig_name
                    FROM pay_monthly pm
                    JOIN emp_master e ON pm.emp_id = e.emp_id
                    LEFT JOIN mst_departments d ON e.dept_id = d.dept_id
                    LEFT JOIN mst_designations des ON e.desig_id = des.desig_id
                    WHERE pm.emp_id = @empId AND pm.status IN ('Approved','Paid')
                    ORDER BY pm.pay_year DESC, pm.pay_month DESC`);
  return result.recordset;
}

/** GET /letters – the employee's documents. */
export async function getLetters(empId) {
  const pool = await getPool();
  const result = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .query("SELECT * FROM emp_documents WHERE emp_id = @empId");
  return result.recordset;
}

/** GET /advances – the employee's salary advances, newest first. */
export async function getAdvances(empId) {
  const pool = await getPool();
  const result = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .query("SELECT * FROM pay_advances WHERE emp_id = @empId ORDER BY created_at DESC");
  return result.recordset;
}

/** GET /appraisals – the employee's appraisals, newest first. */
export async function getAppraisals(empId) {
  const pool = await getPool();
  const result = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .query("SELECT * FROM hr_appraisals WHERE emp_id = @empId ORDER BY created_at DESC");
  return result.recordset;
}

/** GET /team – the active employees who report to this employee (reporting_to is the numeric emp_id). */
export async function getTeam(empId) {
  const pool = await getPool();
  const result = await pool.request()
    .input('empId', sql.Int, parseInt(empId))
    .query("SELECT e.emp_id, e.emp_code, e.first_name, e.last_name, d.desig_name, dp.dept_name, e.profile_pic as photo_url, e.official_email, e.phone as mobile_no FROM emp_master e LEFT JOIN mst_designations d ON e.desig_id = d.desig_id LEFT JOIN mst_departments dp ON e.dept_id = dp.dept_id WHERE e.reporting_to = @empId AND e.emp_status = 'A'");
  return result.recordset;
}
