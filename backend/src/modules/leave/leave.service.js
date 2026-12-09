// Leave: balances, requests and their approval workflow (with balance and att_daily updates), calendar, entitlement,
// annual credit.
import { sql, getPool } from '../../config/db.js';

const SUNDAY = 0;

/** A failure the controller answers with its status and message (400, 404). */
export class LeaveError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Working days between two dates: Sundays are not counted, Saturdays are (adjust per policy). */
function countWorkingDays(startDate, endDate) {
  let count = 0;
  const cur = new Date(startDate);
  const end = new Date(endDate);
  while (cur <= end) {
    if (cur.getDay() !== SUNDAY) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

/** The current year's leave balances of an employee. */
export async function getEmployeeBalance(empId) {
  const pool = await getPool();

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

  return result.recordset;
}

/** Leave balances of all active employees for a year (optional department). */
export async function getAllBalances({ dept_id, year = new Date().getFullYear() }) {
  const pool = await getPool();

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
        AND e.emp_status = 'A'
        ${deptFilter}
      ORDER BY e.full_name, lt.leave_name
    `);

  return result.recordset;
}

/** All leave requests, optionally filtered by status, department, date range and reporting manager. */
export async function getAllRequests({ status, dept_id, from_date, to_date, manager_id }) {
  const pool = await getPool();
  const request = pool.request();

  const filters = [];
  if (status) { request.input('status', sql.NVarChar, status); filters.push('lr.status = @status'); }
  if (dept_id) { request.input('deptId', sql.Int, parseInt(dept_id)); filters.push('e.dept_id = @deptId'); }
  if (from_date) { request.input('fromDate', sql.Date, new Date(from_date)); filters.push('lr.from_date >= @fromDate'); }
  if (to_date) { request.input('toDate', sql.Date, new Date(to_date)); filters.push('lr.to_date <= @toDate'); }
  if (manager_id) { request.input('managerId', sql.Int, parseInt(manager_id)); filters.push('e.reporting_to = @managerId'); }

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

  return result.recordset;
}

/** An employee's own leave requests of a year (optional status). */
export async function getMyRequests(empId, { year = new Date().getFullYear(), status }) {
  const pool = await getPool();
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

  return result.recordset;
}

async function availableBalance(pool, empId, leaveTypeId, year) {
  const balRes = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .input('leaveTypeId', sql.Int, leaveTypeId)
    .input('year', sql.Int, year)
    .query(`
      SELECT (ISNULL(opening_bal, 0) + ISNULL(credited, 0) - ISNULL(availed, 0) - ISNULL(encashed, 0) - ISNULL(lapsed, 0)) AS balance
        FROM leave_balance
        WHERE emp_id = @empId AND leave_type_id = @leaveTypeId AND year = @year
      `);
  return balRes.recordset.length ? balRes.recordset[0].balance : null;
}

async function hasOverlappingRequest(pool, empId, fromDate, toDate) {
  const overlapRes = await pool.request()
    .input('empId', sql.NVarChar, empId)
    .input('fromDate', sql.Date, fromDate)
    .input('toDate', sql.Date, toDate)
    .query(`
        SELECT COUNT(1) AS cnt
        FROM leave_requests
        WHERE emp_id = @empId
          AND status IN ('Pending', 'Approved')
          AND NOT (to_date < @fromDate OR from_date > @toDate)
      `);
  return overlapRes.recordset[0].cnt > 0;
}

/**
 * An employee applies for leave: { leave_type_id, from_date, to_date, reason }. The working days must fit in the
 * balance and must not overlap a pending / approved request. Returns { request_id, no_of_days }.
 */
export async function applyLeave(empId, { leave_type_id, from_date, to_date, reason }) {
  if (!leave_type_id || !from_date || !to_date || !reason) {
    throw new LeaveError(400, 'leave_type_id, from_date, to_date and reason are required');
  }
  const fd = new Date(from_date);
  const td = new Date(to_date);
  if (fd > td) throw new LeaveError(400, 'from_date cannot be after to_date');

  const no_of_days = countWorkingDays(fd, td);
  if (no_of_days <= 0) throw new LeaveError(400, 'No working days in selected date range');

  const pool = await getPool();

  const balance = await availableBalance(pool, empId, leave_type_id, fd.getFullYear());
  if (balance === null || balance < no_of_days) throw new LeaveError(400, 'Insufficient leave balance');

  if (await hasOverlappingRequest(pool, empId, fd, td)) throw new LeaveError(400, 'Overlapping leave request exists');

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

  return { request_id: insertRes.recordset[0].id, no_of_days };
}

async function findRequest(pool, id) {
  const reqRes = await pool.request()
    .input('id', sql.Int, parseInt(id))
    .query(`SELECT * FROM leave_requests WHERE id = @id`);
  return reqRes.recordset[0] || null;
}

/** Runs the steps in one transaction (rolled back when a step fails). */
async function inTransaction(pool, steps) {
  const trans = new sql.Transaction(pool);
  await trans.begin();
  try {
    await steps(trans);
    await trans.commit();
  } catch (innerErr) {
    await trans.rollback();
    throw innerErr;
  }
}

/** Gives the days of an approved request back to the balance (rejected / cancelled after approval). */
async function restoreBalance(trans, lr) {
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
}

/** HR / manager approves a pending request: status, balance deduction and the att_daily days, in one transaction. */
export async function approveLeave(id, approvedBy, { remarks = '' }) {
  const pool = await getPool();

  const lr = await findRequest(pool, id);
  if (!lr) throw new LeaveError(404, 'Leave request not found');
  if (lr.status !== 'Pending') throw new LeaveError(400, `Cannot approve a request in '${lr.status}' status`);

  await inTransaction(pool, async (trans) => {
    await new sql.Request(trans)
      .input('id', sql.Int, parseInt(id))
      .input('approvedBy', sql.NVarChar, approvedBy)
      .input('remarks', sql.NVarChar(500), remarks)
      .query(`
          UPDATE leave_requests
          SET status = 'Approved', approved_by = @approvedBy, action_date = GETDATE(), remarks = @remarks
          WHERE id = @id
        `);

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

    // each day of the range is marked as leave in att_daily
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
  });
}

/** HR / manager rejects a pending or approved request; an approved one gives its days back. */
export async function rejectLeave(id, rejectedBy, { remarks = '' }) {
  const pool = await getPool();

  const lr = await findRequest(pool, id);
  if (!lr) throw new LeaveError(404, 'Leave request not found');
  if (!['Pending', 'Approved'].includes(lr.status)) {
    throw new LeaveError(400, `Cannot reject a request in '${lr.status}' status`);
  }

  await inTransaction(pool, async (trans) => {
    await new sql.Request(trans)
      .input('id', sql.Int, parseInt(id))
      .input('rejectedBy', sql.NVarChar, rejectedBy)
      .input('remarks', sql.NVarChar(500), remarks)
      .query(`
          UPDATE leave_requests
          SET status = 'Rejected', approved_by = @rejectedBy, action_date = GETDATE(), remarks = @remarks
          WHERE id = @id
        `);

    if (lr.status === 'Approved') {
      await restoreBalance(trans, lr);

      // the att_daily days go back from leave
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
  });
}

/** An employee cancels an own pending / approved request that has not started yet. */
export async function cancelLeave(id, empId) {
  const pool = await getPool();

  const reqRes = await pool.request()
    .input('id', sql.Int, parseInt(id))
    .input('empId', sql.NVarChar, empId)
    .query(`SELECT * FROM leave_requests WHERE id = @id AND emp_id = @empId`);

  if (!reqRes.recordset.length) throw new LeaveError(404, 'Leave request not found or not yours');

  const lr = reqRes.recordset[0];
  if (!['Pending', 'Approved'].includes(lr.status)) {
    throw new LeaveError(400, `Cannot cancel a request in '${lr.status}' status`);
  }

  // only an upcoming leave can be cancelled
  if (new Date(lr.from_date) < new Date(new Date().toDateString())) {
    throw new LeaveError(400, 'Cannot cancel a leave that has already started');
  }

  await inTransaction(pool, async (trans) => {
    await new sql.Request(trans)
      .input('id', sql.Int, parseInt(id))
      .query(`UPDATE leave_requests SET status = 'Cancelled' WHERE id = @id`);

    if (lr.status === 'Approved') {
      await restoreBalance(trans, lr);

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
  });
}

/** Approved leaves that start in the given month / year (who is on leave). */
export async function getLeaveCalendar(month, year) {
  const pool = await getPool();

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

  return result.recordset;
}

/** The leave entitlement master (days per active leave type). */
export async function getEntitlement() {
  const pool = await getPool();

  const result = await pool.request().query(`
      SELECT
        leave_type_id                AS id,
        leave_code,
        leave_name                   AS leave_type_name,
        max_annual_days              AS days_entitled,
        carry_forward                AS carry_forward_allowed,
        max_carry_days               AS max_carry_forward_days,
        applicable_to                AS applicable_gender,
        is_paid,
        is_active
      FROM mst_leave_types
      WHERE is_active = 1
      ORDER BY leave_name
    `);

  return result.recordset;
}

/**
 * HR credits leave days: { emp_id (none: every active employee), leave_type_id, days, year }.
 * Returns the answer's message and data.
 */
export async function creditLeave({ emp_id, leave_type_id, days, year = new Date().getFullYear() }) {
  if (!leave_type_id || !days || days <= 0) {
    throw new LeaveError(400, 'leave_type_id and days (>0) are required');
  }

  const pool = await getPool();

  if (emp_id) {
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

    return {
      message: `Credited ${days} day(s) to employee ${emp_id}`,
      data: { emp_id, leave_type_id, days, year },
    };
  }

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

  return {
    message: `Credited ${days} day(s) to all active employees`,
    data: { leave_type_id, days, year },
  };
}
