/**
 * Overtime (OT) Controller
 * Handles OT requests, approvals, rejections, and reporting.
 * OT amount is calculated as: (basic_salary / (working_days * shift_hours)) * ot_hours * ot_rate_multiplier
 */

const sql = require('mssql');
const db = require('../config/db');

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Calculate OT amount.
 * @param {number} basicSalary     - Employee's basic monthly salary
 * @param {number} workingDays     - Standard working days in month (e.g. 26)
 * @param {number} shiftHours      - Standard daily shift hours (e.g. 8)
 * @param {number} otHours         - Actual OT hours worked
 * @param {number} multiplier      - OT rate multiplier (1.5 for normal, 2.0 for holiday)
 */
function calcOTAmount(basicSalary, workingDays = 26, shiftHours = 8, otHours, multiplier = 1.5) {
  const hourlyRate = basicSalary / (workingDays * shiftHours);
  return parseFloat((hourlyRate * otHours * multiplier).toFixed(2));
}

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * GET /api/overtime
 * HR/Manager: List all OT requests.
 * Query params: status, emp_id, from_date, to_date, dept_id
 */
exports.listAllOT = async (req, res) => {
  try {
    const { status, emp_id, from_date, to_date, dept_id } = req.query;
    const pool = await db.getPool();
    const request = pool.request();

    let filters = [];
    if (status)    { request.input('status',   sql.NVarChar, status);            filters.push('ot.status = @status'); }
    if (emp_id)    { request.input('empId',    sql.NVarChar, emp_id);            filters.push('ot.emp_id = @empId'); }
    if (from_date) { request.input('fromDate', sql.Date, new Date(from_date));   filters.push('ot.ot_date >= @fromDate'); }
    if (to_date)   { request.input('toDate',   sql.Date, new Date(to_date));     filters.push('ot.ot_date <= @toDate'); }
    if (dept_id)   { request.input('deptId',   sql.Int, parseInt(dept_id));      filters.push('e.department_id = @deptId'); }

    const where = filters.length ? 'WHERE ' + filters.join(' AND ') : '';

    const result = await request.query(`
      SELECT
        ot.id,
        ot.emp_id,
        e.emp_name,
        d.dept_name,
        ot.ot_date,
        ot.ot_hours,
        ot.ot_amount,
        ot.ot_type,
        ot.reason,
        ot.status,
        ot.requested_on,
        ot.approved_by,
        ot.approved_on,
        ot.remarks
      FROM overtime_requests ot
      JOIN employees e ON e.emp_id = ot.emp_id
      JOIN departments d ON d.id = e.department_id
      ${where}
      ORDER BY ot.requested_on DESC
    `);

    return res.json({ success: true, message: 'OT requests fetched', data: result.recordset });
  } catch (err) {
    console.error('[listAllOT]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/overtime/my
 * Employee: get own OT records.
 * Query params: month, year, status
 */
exports.getMyOT = async (req, res) => {
  try {
    const empId = req.user.emp_id;
    const { month, year, status } = req.query;
    const pool = await db.getPool();
    const request = pool.request().input('empId', sql.NVarChar, empId);

    let filters = ['ot.emp_id = @empId'];
    if (month)  { request.input('month',  sql.Int,      parseInt(month));  filters.push('MONTH(ot.ot_date) = @month'); }
    if (year)   { request.input('year',   sql.Int,      parseInt(year));   filters.push('YEAR(ot.ot_date) = @year'); }
    if (status) { request.input('status', sql.NVarChar, status);           filters.push('ot.status = @status'); }

    const result = await request.query(`
      SELECT
        ot.id,
        ot.ot_date,
        ot.ot_hours,
        ot.ot_amount,
        ot.ot_type,
        ot.reason,
        ot.status,
        ot.requested_on,
        ot.approved_on,
        ot.remarks
      FROM overtime_requests ot
      WHERE ${filters.join(' AND ')}
      ORDER BY ot.ot_date DESC
    `);

    return res.json({ success: true, message: 'Your OT records', data: result.recordset });
  } catch (err) {
    console.error('[getMyOT]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * POST /api/overtime
 * Employee: request OT approval.
 * Body: { ot_date, ot_hours, ot_type ('Normal'|'Holiday'|'Weekend'), reason }
 */
exports.requestOT = async (req, res) => {
  try {
    const empId = req.user.emp_id;
    const { ot_date, ot_hours, ot_type = 'Normal', reason } = req.body;

    if (!ot_date || !ot_hours || !reason) {
      return res.status(400).json({ success: false, message: 'ot_date, ot_hours and reason are required', data: null });
    }
    if (ot_hours <= 0 || ot_hours > 12) {
      return res.status(400).json({ success: false, message: 'ot_hours must be between 0 and 12', data: null });
    }

    const pool = await db.getPool();

    // ── Fetch employee basic salary to estimate OT amount ──────────────────────
    const salRes = await pool.request()
      .input('empId', sql.NVarChar, empId)
      .query(`
        SELECT ISNULL(SUM(esc.amount), 0) AS basic_salary
        FROM emp_salary_components esc
        JOIN pay_components pc ON pc.id = esc.component_id
        WHERE esc.emp_id = @empId AND pc.component_name = 'Basic'
      `);

    const basicSalary  = parseFloat(salRes.recordset[0]?.basic_salary || 0);
    const multiplier   = ot_type === 'Holiday' ? 2.0 : ot_type === 'Weekend' ? 1.75 : 1.5;
    const otAmount     = basicSalary > 0 ? calcOTAmount(basicSalary, 26, 8, parseFloat(ot_hours), multiplier) : 0;

    // ── Duplicate check ────────────────────────────────────────────────────────
    const dupCheck = await pool.request()
      .input('empId', sql.NVarChar, empId)
      .input('otDate', sql.Date, new Date(ot_date))
      .query(`
        SELECT COUNT(1) AS cnt FROM overtime_requests
        WHERE emp_id = @empId AND ot_date = @otDate AND status IN ('Pending', 'Approved')
      `);

    if (dupCheck.recordset[0].cnt > 0) {
      return res.status(400).json({ success: false, message: 'OT request already exists for this date', data: null });
    }

    const insertRes = await pool.request()
      .input('empId',    sql.NVarChar,     empId)
      .input('otDate',   sql.Date,         new Date(ot_date))
      .input('otHours',  sql.Decimal(5,2), parseFloat(ot_hours))
      .input('otAmount', sql.Decimal(10,2), otAmount)
      .input('otType',   sql.NVarChar,     ot_type)
      .input('reason',   sql.NVarChar(500), reason)
      .query(`
        INSERT INTO overtime_requests (emp_id, ot_date, ot_hours, ot_amount, ot_type, reason, status, requested_on)
        OUTPUT INSERTED.id
        VALUES (@empId, @otDate, @otHours, @otAmount, @otType, @reason, 'Pending', GETDATE())
      `);

    return res.status(201).json({
      success: true,
      message: 'OT request submitted successfully',
      data: { id: insertRes.recordset[0].id, ot_hours, ot_amount: otAmount, ot_type }
    });
  } catch (err) {
    console.error('[requestOT]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * PUT /api/overtime/:id/approve
 * HR/Manager: approve an OT request.
 * Body: { remarks }
 */
exports.approveOT = async (req, res) => {
  try {
    const { id } = req.params;
    const approvedBy = req.user.emp_id;
    const { remarks = '' } = req.body;
    const pool = await db.getPool();

    const otRes = await pool.request()
      .input('id', sql.Int, parseInt(id))
      .query(`SELECT * FROM overtime_requests WHERE id = @id`);

    if (!otRes.recordset.length) {
      return res.status(404).json({ success: false, message: 'OT request not found', data: null });
    }

    if (otRes.recordset[0].status !== 'Pending') {
      return res.status(400).json({ success: false, message: `OT request is already '${otRes.recordset[0].status}'`, data: null });
    }

    await pool.request()
      .input('id',         sql.Int,          parseInt(id))
      .input('approvedBy', sql.NVarChar,     approvedBy)
      .input('remarks',    sql.NVarChar(500), remarks)
      .query(`
        UPDATE overtime_requests
        SET status = 'Approved', approved_by = @approvedBy, approved_on = GETDATE(), remarks = @remarks
        WHERE id = @id
      `);

    return res.json({ success: true, message: 'OT request approved', data: { id: parseInt(id) } });
  } catch (err) {
    console.error('[approveOT]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * PUT /api/overtime/:id/reject
 * HR/Manager: reject an OT request.
 * Body: { remarks }
 */
exports.rejectOT = async (req, res) => {
  try {
    const { id } = req.params;
    const rejectedBy = req.user.emp_id;
    const { remarks = '' } = req.body;
    const pool = await db.getPool();

    const otRes = await pool.request()
      .input('id', sql.Int, parseInt(id))
      .query(`SELECT status FROM overtime_requests WHERE id = @id`);

    if (!otRes.recordset.length) {
      return res.status(404).json({ success: false, message: 'OT request not found', data: null });
    }

    if (otRes.recordset[0].status !== 'Pending') {
      return res.status(400).json({ success: false, message: `Only Pending OT requests can be rejected`, data: null });
    }

    await pool.request()
      .input('id',         sql.Int,          parseInt(id))
      .input('rejectedBy', sql.NVarChar,     rejectedBy)
      .input('remarks',    sql.NVarChar(500), remarks)
      .query(`
        UPDATE overtime_requests
        SET status = 'Rejected', approved_by = @rejectedBy, approved_on = GETDATE(), remarks = @remarks
        WHERE id = @id
      `);

    return res.json({ success: true, message: 'OT request rejected', data: { id: parseInt(id) } });
  } catch (err) {
    console.error('[rejectOT]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/overtime/report
 * OT report showing hours and amounts per employee per period.
 * Query params: month, year, dept_id
 */
exports.getOTReport = async (req, res) => {
  try {
    const { month, year, dept_id } = req.query;
    const pool = await db.getPool();
    const request = pool.request();

    let filters = ["ot.status = 'Approved'"];
    if (month)   { request.input('month',  sql.Int, parseInt(month)); filters.push('MONTH(ot.ot_date) = @month'); }
    if (year)    { request.input('year',   sql.Int, parseInt(year));  filters.push('YEAR(ot.ot_date) = @year'); }
    if (dept_id) { request.input('deptId', sql.Int, parseInt(dept_id)); filters.push('e.department_id = @deptId'); }

    const where = 'WHERE ' + filters.join(' AND ');

    const result = await request.query(`
      SELECT
        e.emp_id,
        e.emp_name,
        d.dept_name,
        COUNT(ot.id)          AS ot_sessions,
        SUM(ot.ot_hours)      AS total_ot_hours,
        SUM(ot.ot_amount)     AS total_ot_amount,
        SUM(CASE WHEN ot.ot_type = 'Normal'  THEN ot.ot_hours ELSE 0 END) AS normal_ot_hours,
        SUM(CASE WHEN ot.ot_type = 'Holiday' THEN ot.ot_hours ELSE 0 END) AS holiday_ot_hours,
        SUM(CASE WHEN ot.ot_type = 'Weekend' THEN ot.ot_hours ELSE 0 END) AS weekend_ot_hours
      FROM overtime_requests ot
      JOIN employees e ON e.emp_id = ot.emp_id
      JOIN departments d ON d.id = e.department_id
      ${where}
      GROUP BY e.emp_id, e.emp_name, d.dept_name
      ORDER BY total_ot_amount DESC
    `);

    // Totals row
    const totals = result.recordset.reduce((acc, row) => {
      acc.total_ot_hours  = parseFloat((acc.total_ot_hours + (row.total_ot_hours || 0)).toFixed(2));
      acc.total_ot_amount = parseFloat((acc.total_ot_amount + (row.total_ot_amount || 0)).toFixed(2));
      return acc;
    }, { total_ot_hours: 0, total_ot_amount: 0 });

    return res.json({
      success: true,
      message: 'OT report fetched',
      data: { records: result.recordset, totals }
    });
  } catch (err) {
    console.error('[getOTReport]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};
