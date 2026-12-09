// HR dashboard (mounted at /api/hr): the KPI cards, upcoming birthdays and confirmations, tickets, notices, claims
// and loans.
import { sql, getPool } from '../../config/db.js';
import { helpers } from '../../utils/index.js';

const { localYMD } = helpers;

/** An answer the controller sends as it is: `status` + { success: false, message }. */
const failure = (status, message) => Object.assign(new Error(message), { status, isAnswer: true });

/** The value of `load()`, or `fallback` when it fails (a table that may not exist yet). */
async function optional(load, fallback) {
  try { return await load(); } catch (e) { return fallback; }
}

// ── KPI cards ────────────────────────────────────────────────────────────────

async function employeeCounts(pool, thisMonth, thisYear) {
  const empCountRes = await pool.request()
    .query(`SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN MONTH(doj) = ${thisMonth} AND YEAR(doj) = ${thisYear} THEN 1 ELSE 0 END) AS new_this_month,
        SUM(CASE WHEN emp_status = 'N' THEN 1 ELSE 0 END) AS in_notice_period
      FROM emp_master WHERE emp_status IN ('A','N','P')`);
  return empCountRes.recordset[0];
}

async function todayAttendance(pool, today) {
  const attRes = await pool.request()
    .input('today', sql.Date, today)
    .query(`SELECT
        SUM(CASE WHEN att_status IN ('P','LT') THEN 1 ELSE 0 END) AS present,
        SUM(CASE WHEN att_status = 'L'          THEN 1 ELSE 0 END) AS on_leave
      FROM att_daily WHERE att_date = @today`);
  return attRes.recordset[0];
}

/** Approved leave requests that cover today. */
async function onLeaveToday(pool, today) {
  const leaveRes = await pool.request()
    .input('today2', sql.Date, today)
    .query(`SELECT COUNT(*) AS on_leave_count
        FROM leave_requests
        WHERE status = 'Approved' AND from_date <= @today2 AND to_date >= @today2`);
  return leaveRes.recordset[0].on_leave_count;
}

async function monthPayroll(pool, thisMonth, thisYear) {
  const payrollRes = await pool.request()
    .input('month', sql.Int, thisMonth)
    .input('year', sql.Int, thisYear)
    .query(`SELECT ISNULL(SUM(net_pay), 0) AS mtd_payroll
        FROM pay_monthly WHERE pay_month = @month AND pay_year = @year`);
  return payrollRes.recordset[0].mtd_payroll;
}

async function activeAdvances(pool) {
  const loansRes = await pool.request()
    .query(`SELECT COUNT(*) AS loan_count, ISNULL(SUM(balance_amount), 0) AS total_outstanding
        FROM pay_advances WHERE status = 'Active' AND balance_amount > 0`);
  return loansRes.recordset[0];
}

/** Open vacancies and the high-priority ones (hr_vacancies may not exist yet: 0 and 0). */
const openVacancies = (pool) => optional(async () => {
  const vacRes = await pool.request()
    .query(`SELECT COUNT(*) AS cnt, SUM(CASE WHEN priority = 'High' THEN 1 ELSE 0 END) AS hp
          FROM hr_vacancies WHERE status = 'Open'`);
  return { vacancyCount: vacRes.recordset[0].cnt, highPriority: vacRes.recordset[0].hp || 0 };
}, { vacancyCount: 0, highPriority: 0 });

const appraisalsDueCount = (pool) => optional(async () => {
  const aprRes = await pool.request()
    .query(`SELECT COUNT(*) AS cnt FROM hr_appraisals WHERE status = 'Pending' AND due_date >= GETDATE()`);
  return aprRes.recordset[0].cnt;
}, 0);

/** The notice board: the 5 newest active announcements. */
const noticeBoard = (pool) => optional(async () => {
  const noticeRes = await pool.request()
    .query(`SELECT TOP 5 ann_id AS announcement_id, ann_type AS category, title, body, created_at
          FROM ess_announcements WHERE is_active = 1 AND (valid_to IS NULL OR valid_to >= GETDATE()) ORDER BY created_at DESC`);
  return noticeRes.recordset;
}, []);

const dashboardBirthdays = (pool) => optional(async () => {
  const bdayRes = await pool.request().query(`
        SELECT TOP 10
          e.emp_id, e.first_name, e.last_name, e.full_name, e.dob,
          d.desig_name, dept.dept_name,
          CASE
            WHEN DATEDIFF(day, CAST(GETDATE() AS DATE), CAST(DATEFROMPARTS(YEAR(GETDATE()), MONTH(e.dob), DAY(e.dob)) AS DATE)) < 0
            THEN DATEDIFF(day, CAST(GETDATE() AS DATE), CAST(DATEFROMPARTS(YEAR(GETDATE())+1, MONTH(e.dob), DAY(e.dob)) AS DATE))
            ELSE DATEDIFF(day, CAST(GETDATE() AS DATE), CAST(DATEFROMPARTS(YEAR(GETDATE()), MONTH(e.dob), DAY(e.dob)) AS DATE))
          END AS days_left
        FROM emp_master e
        LEFT JOIN mst_designations d ON d.desig_id = e.desig_id
        LEFT JOIN mst_departments dept ON dept.dept_id = e.dept_id
        WHERE e.dob IS NOT NULL AND e.emp_status = 'A'
          AND (
            (MONTH(e.dob) = MONTH(GETDATE()) AND DAY(e.dob) >= DAY(GETDATE()))
            OR (DATEADD(month, 0, DATEFROMPARTS(YEAR(GETDATE()), MONTH(e.dob), DAY(e.dob))) BETWEEN CAST(GETDATE() AS DATE) AND DATEADD(day, 30, CAST(GETDATE() AS DATE)))
          )
        ORDER BY days_left ASC
      `);
  return bdayRes.recordset;
}, []);

const dashboardConfirmations = (pool) => optional(async () => {
  const confRes = await pool.request().query(`
        SELECT TOP 10
          e.emp_id, e.first_name, e.last_name, e.full_name, e.probation_end,
          d.desig_name, dept.dept_name,
          DATEDIFF(day, CAST(GETDATE() AS DATE), CAST(e.probation_end AS DATE)) AS days_remaining
        FROM emp_master e
        LEFT JOIN mst_designations d ON d.desig_id = e.desig_id
        LEFT JOIN mst_departments dept ON dept.dept_id = e.dept_id
        WHERE e.probation_end IS NOT NULL AND e.emp_status = 'A'
          AND e.probation_end BETWEEN CAST(GETDATE() AS DATE) AND DATEADD(day, 30, CAST(GETDATE() AS DATE))
        ORDER BY e.probation_end ASC
      `);
  return confRes.recordset;
}, []);

/** The 10 newest pending leave requests (short aliases: emp, role, type … are what the dashboard reads). */
const pendingLeaveApprovals = (pool) => optional(async () => {
  const apprRes = await pool.request().query(`
        SELECT TOP 10
          lr.leave_id AS id,
          e.emp_id,
          e.full_name AS emp,
          d.desig_name AS role,
          lt.leave_name AS type,
          lr.total_days AS days,
          lr.reason,
          lr.from_date,
          lr.to_date,
          FORMAT(lr.from_date, 'dd MMM') AS [from],
          FORMAT(lr.to_date, 'dd MMM') AS [to],
          FORMAT(lr.applied_on, 'dd MMM yyyy') AS appliedAt,
          lr.status
        FROM leave_requests lr
        JOIN emp_master e ON e.emp_id = lr.emp_id
        LEFT JOIN mst_designations d ON d.desig_id = e.desig_id
        JOIN mst_leave_types lt ON lt.leave_type_id = lr.leave_type_id
        WHERE lr.status = 'Pending'
        ORDER BY lr.applied_on DESC
      `);
  return apprRes.recordset;
}, []);

/** ₹ amount in Cr / L / K. */
const fmt = (n) => {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
};

/** GET /dashboard-stats, /dashboard, /dashboard/summary – every KPI card of the HR dashboard. */
export async function getDashboardStats() {
  const pool = await getPool();
  const today = localYMD();
  const thisMonth = new Date().getMonth() + 1;
  const thisYear = new Date().getFullYear();

  const empData = await employeeCounts(pool, thisMonth, thisYear);
  const attData = await todayAttendance(pool, today);
  const onLeaveCount = await onLeaveToday(pool, today);
  const mtdPayroll = await monthPayroll(pool, thisMonth, thisYear);
  const loansData = await activeAdvances(pool);
  const { vacancyCount, highPriority } = await openVacancies(pool);
  const appraisalsDue = await appraisalsDueCount(pool);
  const notices = await noticeBoard(pool);
  const upcoming_birthdays = await dashboardBirthdays(pool);
  const upcoming_confirmations = await dashboardConfirmations(pool);
  const pending_approvals = await pendingLeaveApprovals(pool);

  return {
    total_employees: empData.total || 0,
    new_this_month: empData.new_this_month || 0,
    active_present: attData?.present || 0,
    on_leave: onLeaveCount || attData?.on_leave || 0,
    in_notice_period: empData.in_notice_period || 0,
    mtd_payroll_raw: mtdPayroll,
    mtd_payroll: { amount: mtdPayroll, formatted: mtdPayroll > 0 ? fmt(mtdPayroll) : '₹0' },
    active_loans: loansData.loan_count || 0,
    active_loans_count: loansData.loan_count || 0,
    active_loans_amount: loansData.total_outstanding > 0 ? fmt(loansData.total_outstanding) : '₹0',
    open_vacancies: vacancyCount,
    high_priority_vacancies: highPriority,
    appraisals_due: appraisalsDue,
    notices,
    pending_approvals,
    upcoming_birthdays,
    upcoming_confirmations,
    birthdays: upcoming_birthdays,
    confirmations: upcoming_confirmations,
  };
}

// ── Upcoming birthdays / confirmations ───────────────────────────────────────

/** GET /upcoming-birthdays – active employees with a birthday in the next 30 days (10 at most). */
export async function getUpcomingBirthdays() {
  const pool = await getPool();
  const result = await pool.request().query(`
      SELECT TOP 10
        e.emp_id,
        e.first_name, e.last_name, e.full_name,
        e.dob,
        d.desig_name,
        dept.dept_name,
        -- Days until birthday this year
        DATEDIFF(day, CAST(GETDATE() AS DATE),
          CAST(DATEFROMPARTS(YEAR(GETDATE()), MONTH(e.dob), DAY(e.dob)) AS DATE)
        ) AS days_remaining,
        -- If already passed this year, compute for next year
        CASE
          WHEN DATEDIFF(day, CAST(GETDATE() AS DATE),
                CAST(DATEFROMPARTS(YEAR(GETDATE()), MONTH(e.dob), DAY(e.dob)) AS DATE)) < 0
          THEN DATEDIFF(day, CAST(GETDATE() AS DATE),
                CAST(DATEFROMPARTS(YEAR(GETDATE())+1, MONTH(e.dob), DAY(e.dob)) AS DATE))
          ELSE DATEDIFF(day, CAST(GETDATE() AS DATE),
                CAST(DATEFROMPARTS(YEAR(GETDATE()), MONTH(e.dob), DAY(e.dob)) AS DATE))
        END AS days_left
      FROM emp_master e
      LEFT JOIN mst_designations d ON d.desig_id = e.desig_id
      LEFT JOIN mst_departments dept ON dept.dept_id = e.dept_id
      WHERE e.dob IS NOT NULL
        AND e.emp_status = 'A'
        AND (
          -- Birthday coming in next 30 days this year
          (MONTH(e.dob) = MONTH(GETDATE()) AND DAY(e.dob) >= DAY(GETDATE()))
          OR
          (DATEADD(month, 0, DATEFROMPARTS(YEAR(GETDATE()), MONTH(e.dob), DAY(e.dob)))
            BETWEEN CAST(GETDATE() AS DATE) AND DATEADD(day, 30, CAST(GETDATE() AS DATE)))
        )
      ORDER BY
        CASE
          WHEN DATEDIFF(day, CAST(GETDATE() AS DATE),
                CAST(DATEFROMPARTS(YEAR(GETDATE()), MONTH(e.dob), DAY(e.dob)) AS DATE)) < 0
          THEN DATEDIFF(day, CAST(GETDATE() AS DATE),
                CAST(DATEFROMPARTS(YEAR(GETDATE())+1, MONTH(e.dob), DAY(e.dob)) AS DATE))
          ELSE DATEDIFF(day, CAST(GETDATE() AS DATE),
                CAST(DATEFROMPARTS(YEAR(GETDATE()), MONTH(e.dob), DAY(e.dob)) AS DATE))
        END ASC
    `);
  return result.recordset;
}

/** GET /upcoming-confirmations – active employees whose probation ends in the next 30 days (10 at most). */
export async function getUpcomingConfirmations() {
  const pool = await getPool();
  const result = await pool.request().query(`
      SELECT TOP 10
        e.emp_id,
        e.first_name, e.last_name, e.full_name,
        e.probation_end,
        d.desig_name,
        dept.dept_name,
        DATEDIFF(day, CAST(GETDATE() AS DATE), CAST(e.probation_end AS DATE)) AS days_remaining
      FROM emp_master e
      LEFT JOIN mst_designations d ON d.desig_id = e.desig_id
      LEFT JOIN mst_departments dept ON dept.dept_id = e.dept_id
      WHERE e.probation_end IS NOT NULL
        AND e.emp_status = 'A'
        AND e.probation_end BETWEEN CAST(GETDATE() AS DATE) AND DATEADD(day, 30, CAST(GETDATE() AS DATE))
      ORDER BY e.probation_end ASC
    `);
  return result.recordset;
}

// ── Tickets ──────────────────────────────────────────────────────────────────

/** GET /tickets – every HR ticket with the employee, newest first. */
export async function listTickets() {
  const pool = await getPool();
  const result = await pool.request().query(`
      SELECT t.*, e.emp_code, e.full_name
      FROM hr_tickets t
      JOIN emp_master e ON t.emp_id = e.emp_id
      ORDER BY t.created_at DESC
    `);
  return result.recordset;
}

/**
 * PUT /tickets/:id/resolve – body: { resolution_notes, newShiftId, attDate }. A 'Shift Change' ticket with newShiftId
 * moves the employee to that shift; an 'Attendance Regularization' ticket with attDate marks that day present
 * 09:30–18:30. Then the ticket is Resolved.
 */
export async function resolveTicket(id, { resolution_notes, newShiftId, attDate }) {
  const pool = await getPool();

  const ticketRes = await pool.request()
    .input('id', sql.Int, id)
    .query(`SELECT * FROM hr_tickets WHERE ticket_id = @id`);

  if (ticketRes.recordset.length === 0) throw failure(404, 'Ticket not found');

  const ticket = ticketRes.recordset[0];

  if (ticket.category === 'Shift Change' && newShiftId) {
    await pool.request()
      .input('newShiftId', sql.Int, newShiftId)
      .input('emp_id', sql.Int, ticket.emp_id)
      .query(`UPDATE emp_master SET shift_id = @newShiftId WHERE emp_id = @emp_id`);
  } else if (ticket.category === 'Attendance Regularization' && attDate) {
    await pool.request()
      .input('emp_id', sql.Int, ticket.emp_id)
      .input('attDate', sql.Date, attDate)
      .query(`
          UPDATE att_daily
          SET att_status = 'P', punch_in = '09:30', punch_out = '18:30'
          WHERE emp_id = @emp_id AND att_date = @attDate
        `);
  }

  await pool.request()
    .input('id', sql.Int, id)
    .input('notes', sql.NVarChar, resolution_notes || '')
    .query(`UPDATE hr_tickets SET status = 'Resolved', resolution_notes = @notes, updated_at = GETDATE() WHERE ticket_id = @id`);
}

// ── Notices (HR / SUPERADMIN / ADMIN only) ───────────────────────────────────

const isHrUser = (u) => ['HR', 'SUPERADMIN', 'ADMIN'].includes(String(u?.role || '').toUpperCase());

/** POST /notices – body: { category (default GENERAL), title, body, valid_to }. */
export async function addNotice(user, { category, title, body, valid_to }) {
  if (!isHrUser(user)) throw failure(403, 'Only HR can publish notices.');
  if (!String(title || '').trim() || !String(body || '').trim()) throw failure(400, 'Title and body are required.');
  const pool = await getPool();
  await pool.request()
    .input('category', sql.NVarChar, category)
    .input('title', sql.NVarChar, title)
    .input('body', sql.NVarChar, body)
    .input('valid_to', sql.Date, valid_to || null)
    .input('by', sql.Int, user?.userId || user?.id || 0)
    .query(`
        INSERT INTO ess_announcements (ann_type, title, body, valid_to, is_active, created_by, created_at)
        VALUES (ISNULL(@category, 'GENERAL'), @title, @body, @valid_to, 1, @by, GETDATE())
      `);
}

/** DELETE /notices/:id – hides the notice (is_active = 0). */
export async function deleteNotice(user, id) {
  if (!isHrUser(user)) throw failure(403, 'Only HR can delete notices.');
  const pool = await getPool();
  await pool.request()
    .input('id', sql.Int, id)
    .query(`UPDATE ess_announcements SET is_active = 0 WHERE ann_id = @id`);
}

// ── Claims & loans ───────────────────────────────────────────────────────────

/** GET /claims – every claim with the employee name, newest first. */
export async function listClaims() {
  const pool = await getPool();
  const result = await pool.request().query(`
      SELECT c.claim_id, c.emp_id, c.claim_type, c.amount, c.status, c.created_at, e.full_name as emp_name
      FROM hr_claims c
      JOIN emp_master e ON c.emp_id = e.emp_id
      ORDER BY c.created_at DESC
    `);
  return result.recordset;
}

/** PUT /claims/:id – body: { status }. */
export async function setClaimStatus(id, status) {
  const pool = await getPool();
  await pool.request()
    .input('id', sql.Int, id)
    .input('status', sql.NVarChar, status)
    .query(`UPDATE hr_claims SET status = @status, updated_at = GETDATE() WHERE claim_id = @id`);
}

/** GET /loans – the active loans with the outstanding balance (emi × months left), newest first. */
export async function listActiveLoans() {
  const pool = await getPool();
  const result = await pool.request().query(`
      SELECT l.loan_id, l.emp_id, l.loan_type, l.total_amount, l.monthly_emi, l.status, e.full_name as emp_name,
             (l.monthly_emi * l.months_left) as balance
      FROM emp_loans l
      JOIN emp_master e ON l.emp_id = e.emp_id
      WHERE l.status = 'Active'
      ORDER BY l.created_at DESC
    `);
  return result.recordset;
}
