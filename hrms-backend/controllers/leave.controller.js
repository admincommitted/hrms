/**
 * Leave Controller
 * Handles leave balance, requests, approval workflow, and calendar.
 */

const sql = require('mssql');
const db = require('../config/db');

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Calculates the number of working days between two dates (excludes Sundays;
 * extend this to also exclude public holidays if needed).
 */
function countWorkingDays(startDate, endDate) {
  let count = 0;
  const cur = new Date(startDate);
  const end = new Date(endDate);
  while (cur <= end) {
    const day = cur.getDay(); // 0=Sun, 6=Sat
    if (day !== 0) count++; // exclude Sunday; keep Saturday (adjust per policy)
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * GET /api/leave/balance/:empId
 * Returns leave balances for a specific employee.
 */
exports.getEmployeeBalance = async (req, res) => {
  try {
    const { empId } = req.params;
    const pool = await db.getPool();

    const result = await pool.request()
      .input('empId', sql.NVarChar, empId)
      .query(`
        SELECT
          lb.leave_type_id,
          lt.leave_name,
          lb.opening_bal,
          lb.credited,
          lb.availed,
          lb.encashed,
          lb.lapsed,
          (ISNULL(lb.opening_bal, 0) + ISNULL(lb.credited, 0) - ISNULL(lb.availed, 0) - ISNULL(lb.encashed, 0) - ISNULL(lb.lapsed, 0)) AS balance_days,
          lb.closing_bal,
          lb.year
        FROM leave_balance lb JOIN mst_leave_types lt ON lt.leave_type_id = lb.leave_type_id
        WHERE lb.emp_id = @empId
          AND lb.year = YEAR(GETDATE())
        ORDER BY lt.leave_name
      `);

    return res.json({ success: true, message: 'Leave balance fetched', data: result.recordset });
  } catch (err) {
    console.error('[getEmployeeBalance]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/leave/balance
 * Returns leave balances for ALL employees (HR use).
 * Query params: dept_id, year
 */
exports.getAllBalances = async (req, res) => {
  try {
    const { dept_id, year = new Date().getFullYear() } = req.query;
    const pool = await db.getPool();

    const request = pool.request().input('year', sql.Int, parseInt(year));
    let deptFilter = '';
    if (dept_id) {
      request.input('deptId', sql.Int, parseInt(dept_id));
      deptFilter = 'AND e.dept_id = @deptId';
    }

    const result = await request.query(`
      SELECT
        e.emp_id,
        e.full_name,
        d.dept_name,
        lt.leave_name,
        lb.opening_bal,
        lb.credited,
        lb.availed,
        lb.encashed,
        lb.lapsed,
        (ISNULL(lb.opening_bal, 0) + ISNULL(lb.credited, 0) - ISNULL(lb.availed, 0) - ISNULL(lb.encashed, 0) - ISNULL(lb.lapsed, 0)) AS balance_days,
        lb.closing_bal,
        lb.year
      FROM leave_balance lb
      JOIN emp_master e ON e.emp_id = lb.emp_id
      JOIN mst_departments d ON d.dept_id = e.dept_id
      JOIN mst_leave_types lt ON lt.leave_type_id = lb.leave_type_id
      WHERE lb.year = @year
        AND e.status = 'Active'
        ${deptFilter}
      ORDER BY e.full_name, lt.leave_name
    `);

    return res.json({ success: true, message: 'All balances fetched', data: result.recordset });
  } catch (err) {
    console.error('[getAllBalances]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/leave/requests
 * HR/Manager: get all leave requests with optional filters.
 * Query params: status, dept_id, from_date, to_date
 */
exports.getAllRequests = async (req, res) => {
  try {
    const { status, dept_id, from_date, to_date } = req.query;
    const pool = await db.getPool();
    const request = pool.request();

    let filters = [];
    if (status) { request.input('status', sql.NVarChar, status); filters.push('lr.status = @status'); }
    if (dept_id) { request.input('deptId', sql.Int, parseInt(dept_id)); filters.push('e.dept_id = @deptId'); }
    if (from_date) { request.input('fromDate', sql.Date, new Date(from_date)); filters.push('lr.from_date >= @fromDate'); }
    if (to_date) { request.input('toDate', sql.Date, new Date(to_date)); filters.push('lr.to_date <= @toDate'); }
    if (req.query.manager_id) { request.input('managerId', sql.Int, parseInt(req.query.manager_id)); filters.push('e.reporting_to = @managerId'); }

    const whereClause = filters.length ? 'WHERE ' + filters.join(' AND ') : '';

    const result = await request.query(`
      SELECT
        lr.leave_id,
        lr.emp_id,
        e.full_name,
        d.dept_name,
        lt.leave_name,
        lr.from_date,
        lr.to_date,
        lr.total_days,
        lr.reason,
        lr.status,
        lr.applied_on,
        lr.approved_by,
        lr.action_date,
        lr.rejection_reason
      FROM leave_requests lr
      JOIN emp_master e ON e.emp_id = lr.emp_id
      JOIN mst_departments d ON d.dept_id = e.dept_id
      JOIN mst_leave_types lt ON lt.leave_type_id = lr.leave_type_id
      ${whereClause}
      ORDER BY lr.applied_on DESC
    `);

    return res.json({ success: true, message: 'Leave requests fetched', data: result.recordset });
  } catch (err) {
    console.error('[getAllRequests]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/leave/requests/my
 * Employee: get own leave requests.
 * Query params: year, status
 */
exports.getMyRequests = async (req, res) => {
  try {
    const empId = req.user.emp_id;
    const { year = new Date().getFullYear(), status } = req.query;
    const pool = await db.getPool();
    const request = pool.request()
      .input('empId', sql.NVarChar, empId)
      .input('year', sql.Int, parseInt(year));

    let statusFilter = '';
    if (status) { request.input('status', sql.NVarChar, status); statusFilter = 'AND lr.status = @status'; }

    const result = await request.query(`
      SELECT
        lr.leave_id,
        lt.leave_name,
        lr.from_date,
        lr.to_date,
        lr.total_days,
        lr.reason,
        lr.status,
        lr.applied_on,
        lr.action_date,
        lr.rejection_reason
      FROM leave_requests lr
      JOIN mst_leave_types lt ON lt.leave_type_id = lr.leave_type_id
      WHERE lr.emp_id = @empId
        AND YEAR(lr.from_date) = @year
        ${statusFilter}
      ORDER BY lr.applied_on DESC
    `);

    return res.json({ success: true, message: 'Your leave requests', data: result.recordset });
  } catch (err) {
    console.error('[getMyRequests]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * POST /api/leave/requests
 * Employee: apply for leave.
 * Body: { leave_type_id, from_date, to_date, reason }
 */
exports.applyLeave = async (req, res) => {
  try {
    const empId = req.user.emp_id;
    const { leave_type_id, from_date, to_date, reason } = req.body;

    // ── Validation ─────────────────────────────────────────────────────────────
    if (!leave_type_id || !from_date || !to_date || !reason) {
      return res.status(400).json({ success: false, message: 'leave_type_id, from_date, to_date and reason are required', data: null });
    }
    const fd = new Date(from_date);
    const td = new Date(to_date);
    if (fd > td) {
      return res.status(400).json({ success: false, message: 'from_date cannot be after to_date', data: null });
    }

    const no_of_days = countWorkingDays(fd, td);
    if (no_of_days <= 0) {
      return res.status(400).json({ success: false, message: 'No working days in selected date range', data: null });
    }

    const pool = await db.getPool();

    // ── Check balance ──────────────────────────────────────────────────────────
    const balRes = await pool.request()
      .input('empId', sql.NVarChar, empId)
      .input('leaveTypeId', sql.Int, leave_type_id)
      .input('year', sql.Int, fd.getFullYear())
      .query(`
      SELECT (ISNULL(opening_bal, 0) + ISNULL(credited, 0) - ISNULL(availed, 0) - ISNULL(encashed, 0) - ISNULL(lapsed, 0)) AS balance
        FROM leave_balance
        WHERE emp_id = @empId AND leave_type_id = @leaveTypeId AND year = @year
      `);

    if (!balRes.recordset.length || balRes.recordset[0].balance < no_of_days) {
      return res.status(400).json({ success: false, message: 'Insufficient leave balance', data: null });
    }

    // ── Check for overlapping approved/pending requests ────────────────────────
    const overlapRes = await pool.request()
      .input('empId', sql.NVarChar, empId)
      .input('fromDate', sql.Date, fd)
      .input('toDate', sql.Date, td)
      .query(`
        SELECT COUNT(1) AS cnt
        FROM leave_requests
        WHERE emp_id = @empId
          AND status IN ('Pending', 'Approved')
          AND NOT (to_date < @fromDate OR from_date > @toDate)
      `);

    if (overlapRes.recordset[0].cnt > 0) {
      return res.status(400).json({ success: false, message: 'Overlapping leave request exists', data: null });
    }

    // ── Insert leave request ───────────────────────────────────────────────────
    const insertRes = await pool.request()
      .input('empId', sql.NVarChar, empId)
      .input('leaveTypeId', sql.Int, leave_type_id)
      .input('fromDate', sql.Date, fd)
      .input('toDate', sql.Date, td)
      .input('noDays', sql.Decimal(5, 1), no_of_days)
      .input('reason', sql.NVarChar(500), reason)
      .query(`
        INSERT INTO leave_requests (emp_id, leave_type_id, from_date, to_date, no_of_days, reason, status, applied_on)
        OUTPUT INSERTED.id
        VALUES (@empId, @leaveTypeId, @fromDate, @toDate, @noDays, @reason, 'Pending', GETDATE())
      `);

    return res.status(201).json({
      success: true,
      message: 'Leave applied successfully. Awaiting approval.',
      data: { request_id: insertRes.recordset[0].id, no_of_days }
    });
  } catch (err) {
    console.error('[applyLeave]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * PUT /api/leave/requests/:id/approve
 * HR/Manager: approve a leave request.
 * Body: { remarks }
 */
exports.approveLeave = async (req, res) => {
  const transaction = null;
  try {
    const { id } = req.params;
    const approvedBy = req.user.emp_id;
    const { remarks = '' } = req.body;

    const pool = await db.getPool();

    // ── Fetch the request ──────────────────────────────────────────────────────
    const reqRes = await pool.request()
      .input('id', sql.Int, parseInt(id))
      .query(`SELECT * FROM leave_requests WHERE id = @id`);

    if (!reqRes.recordset.length) {
      return res.status(404).json({ success: false, message: 'Leave request not found', data: null });
    }

    const lr = reqRes.recordset[0];
    if (lr.status !== 'Pending') {
      return res.status(400).json({ success: false, message: `Cannot approve a request in '${lr.status}' status`, data: null });
    }

    // ── Begin transaction ──────────────────────────────────────────────────────
    const trans = new sql.Transaction(pool);
    await trans.begin();

    try {
      // 1. Update leave_requests status
      await new sql.Request(trans)
        .input('id', sql.Int, parseInt(id))
        .input('approvedBy', sql.NVarChar, approvedBy)
        .input('remarks', sql.NVarChar(500), remarks)
        .query(`
          UPDATE leave_requests
          SET status = 'Approved', approved_by = @approvedBy, action_date = GETDATE(), remarks = @remarks
          WHERE id = @id
        `);

      // 2. Deduct from leave_balance
      await new sql.Request(trans)
        .input('empId', sql.NVarChar, lr.emp_id)
        .input('leaveTypeId', sql.Int, lr.leave_type_id)
        .input('noDays', sql.Decimal(5, 1), lr.total_days)
        .input('year', sql.Int, new Date(lr.from_date).getFullYear())
        .query(`
          UPDATE leave_balance
          SET availed = ISNULL(availed, 0) + @noDays,
              closing_bal = (ISNULL(opening_bal, 0) + ISNULL(credited, 0) - (ISNULL(availed, 0) + @noDays) - ISNULL(encashed, 0) - ISNULL(lapsed, 0))
          WHERE emp_id = @empId AND leave_type_id = @leaveTypeId AND year = @year
        `);

      // 3. Mark attendance as 'Leave' in att_daily for each day of the range
      await new sql.Request(trans)
        .input('empId', sql.NVarChar, lr.emp_id)
        .input('fromDate', sql.Date, new Date(lr.from_date))
        .input('toDate', sql.Date, new Date(lr.to_date))
        .input('leaveTypeId', sql.Int, lr.leave_type_id)
        .query(`
          UPDATE att_daily
          SET day_status = 'Leave', leave_type_id = @leaveTypeId
          WHERE emp_id = @empId
            AND att_date BETWEEN @fromDate AND @toDate
        `);

      await trans.commit();

      return res.json({ success: true, message: 'Leave request approved successfully', data: { id: parseInt(id) } });
    } catch (innerErr) {
      await trans.rollback();
      throw innerErr;
    }
  } catch (err) {
    console.error('[approveLeave]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * PUT /api/leave/requests/:id/reject
 * HR/Manager: reject a leave request.
 * Body: { remarks }
 */
exports.rejectLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const rejectedBy = req.user.emp_id;
    const { remarks = '' } = req.body;

    const pool = await db.getPool();

    const reqRes = await pool.request()
      .input('id', sql.Int, parseInt(id))
      .query(`SELECT * FROM leave_requests WHERE id = @id`);

    if (!reqRes.recordset.length) {
      return res.status(404).json({ success: false, message: 'Leave request not found', data: null });
    }

    const lr = reqRes.recordset[0];
    if (!['Pending', 'Approved'].includes(lr.status)) {
      return res.status(400).json({ success: false, message: `Cannot reject a request in '${lr.status}' status`, data: null });
    }

    const trans = new sql.Transaction(pool);
    await trans.begin();

    try {
      // 1. Update status to Rejected
      await new sql.Request(trans)
        .input('id', sql.Int, parseInt(id))
        .input('rejectedBy', sql.NVarChar, rejectedBy)
        .input('remarks', sql.NVarChar(500), remarks)
        .query(`
          UPDATE leave_requests
          SET status = 'Rejected', approved_by = @rejectedBy, action_date = GETDATE(), remarks = @remarks
          WHERE id = @id
        `);

      // 2. If was previously approved, restore balance
      if (lr.status === 'Approved') {
        await new sql.Request(trans)
          .input('empId', sql.NVarChar, lr.emp_id)
          .input('leaveTypeId', sql.Int, lr.leave_type_id)
          .input('noDays', sql.Decimal(5, 1), lr.total_days)
          .input('year', sql.Int, new Date(lr.from_date).getFullYear())
          .query(`
            UPDATE leave_balance
            SET availed = ISNULL(availed, 0) - @noDays,
                closing_bal = (ISNULL(opening_bal, 0) + ISNULL(credited, 0) - (ISNULL(availed, 0) - @noDays) - ISNULL(encashed, 0) - ISNULL(lapsed, 0))
            WHERE emp_id = @empId AND leave_type_id = @leaveTypeId AND year = @year
          `);

        // 3. Revert att_daily records back to original status
        await new sql.Request(trans)
          .input('empId', sql.NVarChar, lr.emp_id)
          .input('fromDate', sql.Date, new Date(lr.from_date))
          .input('toDate', sql.Date, new Date(lr.to_date))
          .query(`
            UPDATE att_daily
            SET day_status = 'Absent', leave_type_id = NULL
            WHERE emp_id = @empId
              AND att_date BETWEEN @fromDate AND @toDate
          `);
      }

      await trans.commit();
      return res.json({ success: true, message: 'Leave request rejected', data: { id: parseInt(id) } });
    } catch (innerErr) {
      await trans.rollback();
      throw innerErr;
    }
  } catch (err) {
    console.error('[rejectLeave]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * PUT /api/leave/requests/:id/cancel
 * Employee: cancel own pending (or approved) leave request.
 */
exports.cancelLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const empId = req.user.emp_id;

    const pool = await db.getPool();

    const reqRes = await pool.request()
      .input('id', sql.Int, parseInt(id))
      .input('empId', sql.NVarChar, empId)
      .query(`SELECT * FROM leave_requests WHERE id = @id AND emp_id = @empId`);

    if (!reqRes.recordset.length) {
      return res.status(404).json({ success: false, message: 'Leave request not found or not yours', data: null });
    }

    const lr = reqRes.recordset[0];
    if (!['Pending', 'Approved'].includes(lr.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel a request in '${lr.status}' status`, data: null });
    }

    // Future date check – can only cancel upcoming leaves
    if (new Date(lr.from_date) < new Date(new Date().toDateString())) {
      return res.status(400).json({ success: false, message: 'Cannot cancel a leave that has already started', data: null });
    }

    const trans = new sql.Transaction(pool);
    await trans.begin();

    try {
      await new sql.Request(trans)
        .input('id', sql.Int, parseInt(id))
        .query(`UPDATE leave_requests SET status = 'Cancelled' WHERE id = @id`);

      // Restore balance if it was already approved
      if (lr.status === 'Approved') {
        await new sql.Request(trans)
          .input('empId', sql.NVarChar, lr.emp_id)
          .input('leaveTypeId', sql.Int, lr.leave_type_id)
          .input('noDays', sql.Decimal(5, 1), lr.total_days)
          .input('year', sql.Int, new Date(lr.from_date).getFullYear())
          .query(`
            UPDATE leave_balance
            SET availed = ISNULL(availed, 0) - @noDays,
                closing_bal = (ISNULL(opening_bal, 0) + ISNULL(credited, 0) - (ISNULL(availed, 0) - @noDays) - ISNULL(encashed, 0) - ISNULL(lapsed, 0))
            WHERE emp_id = @empId AND leave_type_id = @leaveTypeId AND year = @year
          `);

        await new sql.Request(trans)
          .input('empId', sql.NVarChar, lr.emp_id)
          .input('fromDate', sql.Date, new Date(lr.from_date))
          .input('toDate', sql.Date, new Date(lr.to_date))
          .query(`
            UPDATE att_daily
            SET day_status = 'Present', leave_type_id = NULL
            WHERE emp_id = @empId
              AND att_date BETWEEN @fromDate AND @toDate
          `);
      }

      await trans.commit();
      return res.json({ success: true, message: 'Leave request cancelled', data: { id: parseInt(id) } });
    } catch (innerErr) {
      await trans.rollback();
      throw innerErr;
    }
  } catch (err) {
    console.error('[cancelLeave]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/leave/calendar/:month/:year
 * Returns approved leave records for the given month/year (who is on leave).
 */
exports.getLeaveCalendar = async (req, res) => {
  try {
    const { month, year } = req.params;
    const pool = await db.getPool();

    const result = await pool.request()
      .input('month', sql.Int, parseInt(month))
      .input('year', sql.Int, parseInt(year))
      .query(`
        SELECT
          lr.leave_id,
          lr.emp_id,
          e.full_name,
          d.dept_name,
          lt.leave_name,
          lr.from_date,
          lr.to_date,
          lr.total_days
        FROM leave_requests lr
        JOIN emp_master e ON e.emp_id = lr.emp_id
        JOIN mst_departments d ON d.dept_id = e.dept_id
        JOIN mst_leave_types lt ON lt.leave_type_id = lr.leave_type_id
        WHERE lr.status = 'Approved'
          AND MONTH(lr.from_date) = @month
          AND YEAR(lr.from_date)  = @year
        ORDER BY lr.from_date, e.full_name
      `);

    return res.json({ success: true, message: 'Leave calendar fetched', data: result.recordset });
  } catch (err) {
    console.error('[getLeaveCalendar]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/leave/entitlement
 * Returns the leave entitlement master (days per leave type).
 */
exports.getEntitlement = async (req, res) => {
  try {
    const pool = await db.getPool();

    const result = await pool.request().query(`
      SELECT
        id,
        leave_type_name,
        days_entitled,
        carry_forward_allowed,
        max_carry_forward_days,
        applicable_gender,
        is_active
      FROM leave_types
      WHERE is_active = 1
      ORDER BY leave_type_name
    `);

    return res.json({ success: true, message: 'Leave entitlement fetched', data: result.recordset });
  } catch (err) {
    console.error('[getEntitlement]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * POST /api/leave/credit
 * HR: Credit annual leave to employee(s).
 * Body: { emp_id (optional – if omitted credits all active employees), leave_type_id, days, year }
 */
exports.creditLeave = async (req, res) => {
  try {
    const { emp_id, leave_type_id, days, year = new Date().getFullYear() } = req.body;

    if (!leave_type_id || !days || days <= 0) {
      return res.status(400).json({ success: false, message: 'leave_type_id and days (>0) are required', data: null });
    }

    const pool = await db.getPool();

    if (emp_id) {
      // ── Credit a single employee ─────────────────────────────────────────────
      await pool.request()
        .input('empId', sql.NVarChar, emp_id)
        .input('leaveTypeId', sql.Int, leave_type_id)
        .input('days', sql.Decimal(5, 1), days)
        .input('year', sql.Int, parseInt(year))
        .query(`
          MERGE leave_balance AS target
          USING (SELECT @empId AS emp_id, @leaveTypeId AS leave_type_id, @year AS year) AS src
            ON target.emp_id = src.emp_id AND target.leave_type_id = src.leave_type_id AND target.year = src.year
          WHEN MATCHED THEN
            UPDATE SET credited = ISNULL(credited, 0) + @days,
                       closing_bal = (ISNULL(opening_bal, 0) + ISNULL(credited, 0) + @days - ISNULL(availed, 0) - ISNULL(encashed, 0) - ISNULL(lapsed, 0)),
                       updated_at = GETDATE()
          WHEN NOT MATCHED THEN
            INSERT (emp_id, leave_type_id, year, opening_bal, credited, availed, encashed, lapsed, closing_bal, updated_at)
            VALUES (@empId, @leaveTypeId, @year, 0, @days, 0, 0, 0, @days, GETDATE());
        `);

      return res.json({ success: true, message: `Credited ${days} day(s) to employee ${emp_id}`, data: { emp_id, leave_type_id, days, year } });
    } else {
      // ── Credit all active employees ──────────────────────────────────────────
      await pool.request()
        .input('leaveTypeId', sql.Int, leave_type_id)
        .input('days', sql.Decimal(5, 1), days)
        .input('year', sql.Int, parseInt(year))
        .query(`
          MERGE leave_balance AS target
          USING (
            SELECT emp_id, @leaveTypeId AS leave_type_id, @year AS year
            FROM employees
            WHERE status = 'Active'
          ) AS src
            ON target.emp_id = src.emp_id AND target.leave_type_id = src.leave_type_id AND target.year = src.year
          WHEN MATCHED THEN
            UPDATE SET credited = ISNULL(credited, 0) + @days,
                       closing_bal = (ISNULL(opening_bal, 0) + ISNULL(credited, 0) + @days - ISNULL(availed, 0) - ISNULL(encashed, 0) - ISNULL(lapsed, 0)),
                       updated_at = GETDATE()
          WHEN NOT MATCHED THEN
            INSERT (emp_id, leave_type_id, year, opening_bal, credited, availed, encashed, lapsed, closing_bal, updated_at)
            VALUES (src.emp_id, @leaveTypeId, @year, 0, @days, 0, 0, 0, @days, GETDATE());
        `);

      return res.json({ success: true, message: `Credited ${days} day(s) to all active employees`, data: { leave_type_id, days, year } });
    }
  } catch (err) {
    console.error('[creditLeave]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};



