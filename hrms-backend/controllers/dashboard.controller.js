/**
 * HR Dashboard API
 * GET /api/hr/dashboard-stats
 * Returns all KPI cards data for HRMS Dashboard
 */
const sql = require('mssql');
const { getPool } = require('../config/db');
const { localYMD } = require('../utils/helpers');

exports.getDashboardStats = async (req, res) => {
  try {
    const pool = await getPool();
    const today = localYMD();
    const thisMonth = new Date().getMonth() + 1;
    const thisYear = new Date().getFullYear();

    // ── 1. Total Employees ──────────────────────────────────────────────────
    const empCountRes = await pool.request()
      .query(`SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN MONTH(doj) = ${thisMonth} AND YEAR(doj) = ${thisYear} THEN 1 ELSE 0 END) AS new_this_month,
        SUM(CASE WHEN emp_status = 'N' THEN 1 ELSE 0 END) AS in_notice_period
      FROM emp_master WHERE emp_status IN ('A','N','P')`);
    const empData = empCountRes.recordset[0];

    // ── 2. Today's Attendance ──────────────────────────────────────────────
    const attRes = await pool.request()
      .input('today', sql.Date, today)
      .query(`SELECT
        SUM(CASE WHEN att_status IN ('P','LT') THEN 1 ELSE 0 END) AS present,
        SUM(CASE WHEN att_status = 'L'          THEN 1 ELSE 0 END) AS on_leave
      FROM att_daily WHERE att_date = @today`);
    const attData = attRes.recordset[0];

    // ── 3. On Leave today (from leave_requests) ───────────────────────────
    const leaveRes = await pool.request()
      .input('today2', sql.Date, today)
      .query(`SELECT COUNT(*) AS on_leave_count 
        FROM leave_requests 
        WHERE status = 'Approved' AND from_date <= @today2 AND to_date >= @today2`);
    const onLeaveCount = leaveRes.recordset[0].on_leave_count;

    // ── 4. MTD Payroll ─────────────────────────────────────────────────────
    const payrollRes = await pool.request()
      .input('month', sql.Int, thisMonth)
      .input('year',  sql.Int, thisYear)
      .query(`SELECT ISNULL(SUM(net_pay), 0) AS mtd_payroll 
        FROM pay_monthly WHERE pay_month = @month AND pay_year = @year`);
    const mtdPayroll = payrollRes.recordset[0].mtd_payroll;

    // ── 5. Active Loans / Advances ────────────────────────────────────────
    const loansRes = await pool.request()
      .query(`SELECT COUNT(*) AS loan_count, ISNULL(SUM(balance_amount), 0) AS total_outstanding
        FROM pay_advances WHERE status = 'Active' AND balance_amount > 0`);
    const loansData = loansRes.recordset[0];

    // ── 6. Vacancies (from hr_vacancies table if exists, else 0) ──────────
    let vacancyCount = 0;
    let highPriority = 0;
    try {
      const vacRes = await pool.request()
        .query(`SELECT COUNT(*) AS cnt, SUM(CASE WHEN priority = 'High' THEN 1 ELSE 0 END) AS hp 
          FROM hr_vacancies WHERE status = 'Open'`);
      vacancyCount = vacRes.recordset[0].cnt;
      highPriority = vacRes.recordset[0].hp || 0;
    } catch (e) { /* table may not exist yet */ }

    // ── 7. Appraisals Due ─────────────────────────────────────────────────
    let appraisalsDue = 0;
    try {
      const aprRes = await pool.request()
        .query(`SELECT COUNT(*) AS cnt FROM hr_appraisals WHERE status = 'Pending' AND due_date >= GETDATE()`);
      appraisalsDue = aprRes.recordset[0].cnt;
    } catch (e) { /* table may not exist yet */ }

    // ── 8. Notice Board ───────────────────────────────────────────────────
    let notices = [];
    try {
      const noticeRes = await pool.request()
        .query(`SELECT TOP 5 ann_id AS announcement_id, ann_type AS category, title, body, created_at 
          FROM ess_announcements WHERE is_active = 1 AND (valid_to IS NULL OR valid_to >= GETDATE()) ORDER BY created_at DESC`);
      notices = noticeRes.recordset;
    } catch (e) { /* table may not exist */ }

    // ── 9. Upcoming Birthdays ──────────────────────────────────────────────
    let upcoming_birthdays = [];
    try {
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
      upcoming_birthdays = bdayRes.recordset;
    } catch(e) { /* silent */ }

    // ── 10. Upcoming Confirmations ────────────────────────────────────────
    let upcoming_confirmations = [];
    try {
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
      upcoming_confirmations = confRes.recordset;
    } catch(e) { /* silent */ }

    // ── 11. Pending Approvals ──────────────────────────────────────────────
    let pending_approvals = [];
    try {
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
      pending_approvals = apprRes.recordset;
    } catch(e) { /* silent */ }

    // ── Format response ───────────────────────────────────────────────────
    const fmt = (n) => {
      if (n >= 10000000) return `₹${(n/10000000).toFixed(1)}Cr`;
      if (n >= 100000)  return `₹${(n/100000).toFixed(1)}L`;
      if (n >= 1000)    return `₹${(n/1000).toFixed(1)}K`;
      return `₹${n}`;
    };

    return res.json({
      success: true,
      data: {
        total_employees:  empData.total || 0,
        new_this_month:   empData.new_this_month || 0,
        active_present:   attData?.present || 0,
        on_leave:         onLeaveCount || attData?.on_leave || 0,
        in_notice_period: empData.in_notice_period || 0,
        mtd_payroll_raw:  mtdPayroll,
        mtd_payroll:      { amount: mtdPayroll, formatted: mtdPayroll > 0 ? fmt(mtdPayroll) : '₹0' },
        active_loans:     loansData.loan_count || 0,
        active_loans_count: loansData.loan_count || 0,
        active_loans_amount: loansData.total_outstanding > 0 ? fmt(loansData.total_outstanding) : '₹0',
        open_vacancies:   vacancyCount,
        high_priority_vacancies: highPriority,
        appraisals_due:   appraisalsDue,
        notices:          notices,
        pending_approvals,
        upcoming_birthdays,
        upcoming_confirmations,
        birthdays:        upcoming_birthdays,
        confirmations:    upcoming_confirmations,
      }
    });
  } catch (err) {
    console.error('[dashboard] getDashboardStats error:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};


// ------------------------------------------------------------------------------
// GET /api/hr/upcoming-birthdays
// Returns employees with birthdays in next 30 days
// ------------------------------------------------------------------------------
exports.getUpcomingBirthdays = async (req, res) => {
  try {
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
    return res.json({ success: true, data: result.recordset });
  } catch (err) {
    console.error('[dashboard] getUpcomingBirthdays error:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ------------------------------------------------------------------------------
// GET /api/hr/upcoming-confirmations
// Returns employees whose probation ends in next 30 days
// ------------------------------------------------------------------------------
exports.getUpcomingConfirmations = async (req, res) => {
  try {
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
    return res.json({ success: true, data: result.recordset });
  } catch (err) {
    console.error('[dashboard] getUpcomingConfirmations error:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};
// ------------------------------------------------------------------------------
// GET /api/hr/tickets
// ------------------------------------------------------------------------------
exports.getTickets = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT t.*, e.emp_code, e.full_name
      FROM hr_tickets t
      JOIN emp_master e ON t.emp_id = e.emp_id
      ORDER BY t.created_at DESC
    `);
    return res.json({ success: true, data: result.recordset });
  } catch (err) {
    console.error('[dashboard] getTickets error:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ------------------------------------------------------------------------------
// PUT /api/hr/tickets/:id/resolve
// ------------------------------------------------------------------------------
exports.resolveTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { resolution_notes, newShiftId, attDate } = req.body;
    const pool = await getPool();
    
    const ticketRes = await pool.request()
      .input('id', require('mssql').Int, id)
      .query(`SELECT * FROM hr_tickets WHERE ticket_id = @id`);
      
    if (ticketRes.recordset.length === 0) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }
    
    const ticket = ticketRes.recordset[0];
    
    if (ticket.category === 'Shift Change' && newShiftId) {
      await pool.request()
        .input('newShiftId', require('mssql').Int, newShiftId)
        .input('emp_id', require('mssql').Int, ticket.emp_id)
        .query(`UPDATE emp_master SET shift_id = @newShiftId WHERE emp_id = @emp_id`);
    } else if (ticket.category === 'Attendance Regularization' && attDate) {
      await pool.request()
        .input('emp_id', require('mssql').Int, ticket.emp_id)
        .input('attDate', require('mssql').Date, attDate)
        .query(`
          UPDATE att_daily 
          SET att_status = 'P', punch_in = '09:30', punch_out = '18:30' 
          WHERE emp_id = @emp_id AND att_date = @attDate
        `);
    }
    
    await pool.request()
      .input('id', require('mssql').Int, id)
      .input('notes', require('mssql').NVarChar, resolution_notes || '')
      .query(`UPDATE hr_tickets SET status = 'Resolved', resolution_notes = @notes, updated_at = GETDATE() WHERE ticket_id = @id`);
      
    return res.json({ success: true, message: 'Ticket resolved' });
  } catch (err) {
    console.error('[dashboard] resolveTicket error:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ------------------------------------------------------------------------------
// POST /api/hr/notices
// ------------------------------------------------------------------------------
const isHrUser = (u) => ['HR', 'SUPERADMIN', 'ADMIN'].includes(String(u?.role || '').toUpperCase());

exports.addNotice = async (req, res) => {
  try {
    if (!isHrUser(req.user)) return res.status(403).json({ success: false, message: 'Only HR can publish notices.' });
    const { category, title, body, valid_to } = req.body;
    if (!String(title || '').trim() || !String(body || '').trim()) return res.status(400).json({ success: false, message: 'Title and body are required.' });
    const pool = await getPool();
    await pool.request()
      .input('category', require('mssql').NVarChar, category)
      .input('title', require('mssql').NVarChar, title)
      .input('body', require('mssql').NVarChar, body)
      .input('valid_to', require('mssql').Date, valid_to || null)
      .input('by', require('mssql').Int, req.user?.userId || req.user?.id || 0)
      .query(`
        INSERT INTO ess_announcements (ann_type, title, body, valid_to, is_active, created_by, created_at)
        VALUES (ISNULL(@category, 'GENERAL'), @title, @body, @valid_to, 1, @by, GETDATE())
      `);
    return res.json({ success: true, message: 'Notice added successfully' });
  } catch (err) {
    console.error('[dashboard] addNotice error:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ------------------------------------------------------------------------------
// DELETE /api/hr/notices/:id
// ------------------------------------------------------------------------------
exports.deleteNotice = async (req, res) => {
  try {
    if (!isHrUser(req.user)) return res.status(403).json({ success: false, message: 'Only HR can delete notices.' });
    const { id } = req.params;
    const pool = await getPool();
    await pool.request()
      .input('id', require('mssql').Int, id)
      .query(`UPDATE ess_announcements SET is_active = 0 WHERE ann_id = @id`);
    return res.json({ success: true, message: 'Notice deleted successfully' });
  } catch (err) {
    console.error('[dashboard] deleteNotice error:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};


// ------------------------------------------------------------------------------
// GET /api/hr/claims
// ------------------------------------------------------------------------------
exports.getClaims = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT c.claim_id, c.emp_id, c.claim_type, c.amount, c.status, c.created_at, e.full_name as emp_name
      FROM hr_claims c
      JOIN emp_master e ON c.emp_id = e.emp_id
      ORDER BY c.created_at DESC
    `);
    return res.json({ success: true, data: result.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ------------------------------------------------------------------------------
// PUT /api/hr/claims/:id
// ------------------------------------------------------------------------------
exports.updateClaimStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const pool = await getPool();
    await pool.request()
      .input('id', require('mssql').Int, id)
      .input('status', require('mssql').NVarChar, status)
      .query(`UPDATE hr_claims SET status = @status, updated_at = GETDATE() WHERE claim_id = @id`);
    return res.json({ success: true, message: `Claim ${status}` });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ------------------------------------------------------------------------------
// GET /api/hr/loans
// ------------------------------------------------------------------------------
exports.getLoans = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT l.loan_id, l.emp_id, l.loan_type, l.total_amount, l.monthly_emi, l.status, e.full_name as emp_name,
             (l.monthly_emi * l.months_left) as balance
      FROM emp_loans l
      JOIN emp_master e ON l.emp_id = e.emp_id
      WHERE l.status = 'Active'
      ORDER BY l.created_at DESC
    `);
    return res.json({ success: true, data: result.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

