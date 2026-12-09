// Payroll: the draft of a month (computed, not saved), processing into pay_monthly / pay_items (with advance
// recovery), payslips, approval, summary and report.
import { sql, getPool } from '../../config/db.js';

// OT pay: basic / 26 working days / 8 hours, at double rate
const OT_WORKING_DAYS = 26;
const OT_SHIFT_HOURS = 8;
const OT_RATE = 2;
const DEFAULT_PROCESSED_BY = 1;

/** A failure the controller answers with its status and message (400). */
export class PayrollError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Month bounds and the financial year (April - March, e.g. '2026-27') of a pay month. */
function payPeriod(month, year) {
  const m = parseInt(month);
  const y = parseInt(year);
  const total_days = new Date(y, m, 0).getDate();
  const firstDay = `${y}-${String(m).padStart(2, '0')}-01`;
  const lastDay = `${y}-${String(m).padStart(2, '0')}-${total_days}`;
  const fy = m > 3 ? `${y}-${(y + 1).toString().slice(-2)}` : `${y - 1}-${y.toString().slice(-2)}`;
  return { m, y, total_days, firstDay, lastDay, fy };
}

/** Paid days (present / late / leave / holiday / weekend rows) and OT minutes of an employee in the month. */
async function loadAttendanceTotals(pool, empId, firstDay, lastDay) {
  const attRes = await pool.request()
    .input('empId', sql.Int, empId)
    .input('start', sql.Date, firstDay)
    .input('end', sql.Date, lastDay)
    .query(`
                    SELECT COUNT(*) as paid_days, ISNULL(SUM(ot_mins), 0) as ot_mins
                    FROM att_daily 
                    WHERE emp_id = @empId AND att_date BETWEEN @start AND @end
                    AND att_status IN ('Present','Late','Leave','Holiday','Weekend')
                `);
  return {
    paid_days: attRes.recordset[0].paid_days || 0,
    ot_mins: attRes.recordset[0].ot_mins || 0,
  };
}

/** The salary components prorated by paid days, the OT amount and the fixed deductions of the salary structure. */
function earnings(emp, paid_days, ot_mins, total_days) {
  const factor = total_days > 0 ? (paid_days / total_days) : 0;
  const calc = (val) => Math.round((val || 0) * factor * 100) / 100;

  const b_basic = calc(emp.basic);
  const b_hra = calc(emp.hra);
  const b_conveyance = calc(emp.conveyance);
  const b_medical = calc(emp.medical);
  const b_special = calc(emp.special_allow);
  const b_other = calc(emp.other_allow);
  const gross_earning = b_basic + b_hra + b_conveyance + b_medical + b_special + b_other;

  const ot_hours = ot_mins / 60;
  const ot_amount = Math.round((((emp.basic || 0) / OT_WORKING_DAYS / OT_SHIFT_HOURS) * ot_hours * OT_RATE) * 100) / 100;

  return {
    lop_days: total_days - paid_days,
    leave_days: 0,
    b_basic, b_hra, b_conveyance, b_medical, b_special, b_other, gross_earning,
    ot_amount,
    pf_emp: emp.pf_employee || 0,
    esi_emp: emp.esi_employee || 0,
    pt: emp.professional_tax || 0,
  };
}

/** Total deductions and net pay. */
function netPay(pay, advance_recovery, tds) {
  const other_deductions = 0;
  const total_deductions = pay.pf_emp + pay.esi_emp + pay.pt + advance_recovery + tds + other_deductions;
  const net_pay = pay.gross_earning + pay.ot_amount - total_deductions;
  return { other_deductions, total_deductions, net_pay };
}

// ── Draft ────────────────────────────────────────────────────────────────────

async function draftAdvanceRecovery(pool, empId) {
  const advRes = await pool.request()
    .input('empId', sql.Int, empId)
    .query(`
                    SELECT ISNULL(SUM(monthly_recovery), 0) as total_recovery 
                    FROM pay_advances 
                    WHERE emp_id = @empId AND status = 'Approved' AND balance_amount > 0
                `);
  return advRes.recordset[0].total_recovery;
}

async function draftMonthlyTds(pool, empId, fy) {
  const tdsRes = await pool.request()
    .input('empId', sql.Int, empId)
    .input('fy', sql.VarChar, fy)
    .query(`SELECT ISNULL(monthly_tds, 0) as tds FROM emp_tds WHERE emp_id = @empId AND fy = @fy`);
  return tdsRes.recordset.length > 0 ? tdsRes.recordset[0].tds : 0;
}

async function savedPayrollOf(pool, empId, m, y) {
  const existRes = await pool.request()
    .input('empId', sql.Int, empId)
    .input('m', sql.Int, m)
    .input('y', sql.Int, y)
    .query(`SELECT status, payroll_id FROM pay_monthly WHERE emp_id = @empId AND pay_month = @m AND pay_year = @y`);
  return existRes.recordset[0] || null;
}

async function draftOfEmployee(pool, emp, period) {
  const { m, y, total_days, firstDay, lastDay, fy } = period;
  const { paid_days, ot_mins } = await loadAttendanceTotals(pool, emp.emp_id, firstDay, lastDay);
  const pay = earnings(emp, paid_days, ot_mins, total_days);
  const advance_recovery = await draftAdvanceRecovery(pool, emp.emp_id);
  const tds = await draftMonthlyTds(pool, emp.emp_id, fy);
  const { other_deductions, total_deductions, net_pay } = netPay(pay, advance_recovery, tds);

  const saved = await savedPayrollOf(pool, emp.emp_id, m, y);
  const status = saved ? saved.status : 'Not Processed';
  const payroll_id = saved ? saved.payroll_id : null;

  return {
    payroll_id, emp_id: emp.emp_id, emp_code: emp.emp_code, first_name: emp.first_name, last_name: emp.last_name,
    pay_month: m, pay_year: y, total_days, paid_days, lop_days: pay.lop_days, leave_days: pay.leave_days,
    ot_mins, ot_amount: pay.ot_amount,
    basic: pay.b_basic, hra: pay.b_hra, conveyance: pay.b_conveyance, medical: pay.b_medical,
    special_allow: pay.b_special, other_allow: pay.b_other,
    gross_earning: pay.gross_earning, pf_employee: pay.pf_emp, pf_employer: emp.pf_employer, esi_employee: pay.esi_emp,
    professional_tax: pay.pt, tds, advance_recovery, other_deductions,
    total_deductions, net_pay, status,
  };
}

/** The computed payroll of every active employee with a salary structure, and each one's saved status. */
export async function getDraftPayroll(month, year) {
  const pool = await getPool();
  if (!month || !year) throw new PayrollError(400, 'Month and year required');

  const period = payPeriod(month, year);

  const empRes = await pool.request().query(`
            SELECT e.emp_id, e.emp_code, e.first_name, e.last_name, 
                   s.basic, s.hra, s.conveyance, s.medical, s.special_allow, s.other_allow, 
                   s.gross_monthly, s.pf_employee, s.pf_employer, s.esi_employee, s.esi_employer, s.professional_tax
            FROM emp_master e
            JOIN emp_salary_structure s ON e.emp_id = s.emp_id AND s.is_active = 1
            WHERE e.emp_status = 'A'
        `);

  const payrollData = [];
  for (const emp of empRes.recordset) payrollData.push(await draftOfEmployee(pool, emp, period));
  return payrollData;
}

// ── Process ──────────────────────────────────────────────────────────────────

async function advanceRecovery(pool, empId) {
  const advRes = await pool.request().input('empId', sql.Int, empId).query(`SELECT ISNULL(SUM(monthly_recovery), 0) as total_recovery FROM pay_advances WHERE emp_id = @empId AND status = 'Approved' AND balance_amount > 0`);
  return advRes.recordset[0].total_recovery;
}

async function monthlyTds(pool, empId, fy) {
  const tdsRes = await pool.request().input('empId', sql.Int, empId).input('fy', sql.VarChar, fy).query(`SELECT ISNULL(monthly_tds, 0) as tds FROM emp_tds WHERE emp_id = @empId AND fy = @fy`);
  return tdsRes.recordset.length > 0 ? tdsRes.recordset[0].tds : 0;
}

/** Inserts or (while still Draft) updates the pay_monthly row; returns the merge's OUTPUT rows (none: not Draft). */
async function mergePayMonthly(pool, emp, period, figures, processed_by) {
  const { m, y, total_days } = period;
  const { paid_days, ot_mins, pay, tds, advance_recovery, other_deductions, total_deductions, net_pay } = figures;
  const mergeRes = await pool.request()
    .input('empId', sql.Int, emp.emp_id).input('m', sql.Int, m).input('y', sql.Int, y).input('totalDays', sql.Int, total_days)
    .input('paidDays', sql.Decimal(5, 2), paid_days).input('lopDays', sql.Decimal(5, 2), pay.lop_days)
    .input('leaveDays', sql.Decimal(5, 2), pay.leave_days)
    .input('otMins', sql.Int, ot_mins).input('otAmt', sql.Decimal(10, 2), pay.ot_amount)
    .input('basic', sql.Decimal(10, 2), pay.b_basic).input('hra', sql.Decimal(10, 2), pay.b_hra)
    .input('conv', sql.Decimal(10, 2), pay.b_conveyance)
    .input('med', sql.Decimal(10, 2), pay.b_medical).input('spl', sql.Decimal(10, 2), pay.b_special)
    .input('oth', sql.Decimal(10, 2), pay.b_other)
    .input('gross', sql.Decimal(10, 2), pay.gross_earning).input('pfE', sql.Decimal(10, 2), pay.pf_emp)
    .input('pfR', sql.Decimal(10, 2), emp.pf_employer || 0)
    .input('esi', sql.Decimal(10, 2), pay.esi_emp).input('pt', sql.Decimal(10, 2), pay.pt).input('tds', sql.Decimal(10, 2), tds)
    .input('adv', sql.Decimal(10, 2), advance_recovery)
    .input('othDed', sql.Decimal(10, 2), other_deductions).input('totDed', sql.Decimal(10, 2), total_deductions)
    .input('net', sql.Decimal(10, 2), net_pay).input('pBy', sql.Int, processed_by)
    .query(`
                    MERGE pay_monthly AS target
                    USING (SELECT @empId as emp_id, @m as pay_month, @y as pay_year) AS source
                    ON (target.emp_id = source.emp_id AND target.pay_month = source.pay_month AND target.pay_year = source.pay_year)
                    WHEN MATCHED AND target.status = 'Draft' THEN
                        UPDATE SET 
                            total_days=@totalDays, paid_days=@paidDays, lop_days=@lopDays, leave_days=@leaveDays, ot_mins=@otMins, ot_amount=@otAmt, 
                            basic=@basic, hra=@hra, conveyance=@conv, medical=@med, special_allow=@spl, other_allow=@oth, gross_earning=@gross, 
                            pf_employee=@pfE, pf_employer=@pfR, esi_employee=@esi, professional_tax=@pt, tds=@tds, advance_recovery=@adv, other_deductions=@othDed,
                            total_deductions=@totDed, net_pay=@net, processed_by=@pBy, processed_on=GETDATE()
                    WHEN NOT MATCHED THEN
                        INSERT (emp_id, pay_month, pay_year, total_days, paid_days, lop_days, leave_days, ot_mins, ot_amount, basic, hra, conveyance, medical, special_allow, other_allow, gross_earning, pf_employee, pf_employer, esi_employee, professional_tax, tds, advance_recovery, other_deductions, total_deductions, net_pay, status, processed_by, processed_on)
                        VALUES (@empId, @m, @y, @totalDays, @paidDays, @lopDays, @leaveDays, @otMins, @otAmt, @basic, @hra, @conv, @med, @spl, @oth, @gross, @pfE, @pfR, @esi, @pt, @tds, @adv, @othDed, @totDed, @net, 'Draft', @pBy, GETDATE())
                    OUTPUT INSERTED.payroll_id, $action;
                `);
  return mergeRes.recordset;
}

/** The pay_items of a payroll row again: every earning and deduction above zero. */
async function replacePayItems(pool, pid, pay, tds, advance_recovery) {
  await pool.request().input('pid', sql.Int, pid).query("DELETE FROM pay_items WHERE payroll_id = @pid");

  const itemsToInsert = [
    { comp_type: 'EARNING', amount: pay.b_basic }, { comp_type: 'EARNING', amount: pay.b_hra },
    { comp_type: 'EARNING', amount: pay.b_conveyance },
    { comp_type: 'EARNING', amount: pay.b_medical }, { comp_type: 'EARNING', amount: pay.b_special },
    { comp_type: 'EARNING', amount: pay.b_other },
    { comp_type: 'DEDUCTION', amount: pay.pf_emp }, { comp_type: 'DEDUCTION', amount: pay.esi_emp },
    { comp_type: 'DEDUCTION', amount: pay.pt },
    { comp_type: 'DEDUCTION', amount: tds }, { comp_type: 'DEDUCTION', amount: advance_recovery },
  ].filter((i) => i.amount > 0);

  for (const item of itemsToInsert) {
    await pool.request().input('pid', sql.Int, pid).input('ct', sql.VarChar, item.comp_type).input('amt', sql.Decimal(10, 2), item.amount)
      .query(`INSERT INTO pay_items (payroll_id, comp_type, amount) VALUES (@pid, @ct, @amt)`);
  }
}

/** Each active advance of the employee recovers its monthly amount. */
async function recoverAdvances(pool, empId) {
  const activeAdv = await pool.request().input('empId', sql.Int, empId).query(`SELECT advance_id, monthly_recovery FROM pay_advances WHERE emp_id = @empId AND status = 'Approved' AND balance_amount > 0`);
  for (const adv of activeAdv.recordset) {
    await pool.request().input('advId', sql.Int, adv.advance_id).input('rec', sql.Decimal(10, 2), adv.monthly_recovery).query(`UPDATE pay_advances SET recovered_amount = ISNULL(recovered_amount,0) + @rec, balance_amount = balance_amount - @rec WHERE advance_id = @advId`);
  }
}

/** Computes and saves one employee's payroll; false when the saved row is no longer Draft (skipped). */
async function processEmployee(pool, emp, period, processed_by) {
  const { total_days, firstDay, lastDay, fy } = period;
  const { paid_days, ot_mins } = await loadAttendanceTotals(pool, emp.emp_id, firstDay, lastDay);
  const pay = earnings(emp, paid_days, ot_mins, total_days);
  const advance_recovery = await advanceRecovery(pool, emp.emp_id);
  const tds = await monthlyTds(pool, emp.emp_id, fy);
  const { other_deductions, total_deductions, net_pay } = netPay(pay, advance_recovery, tds);

  const merged = await mergePayMonthly(pool, emp, period, {
    paid_days, ot_mins, pay, tds, advance_recovery, other_deductions, total_deductions, net_pay,
  }, processed_by);
  if (!merged || merged.length === 0) return false;

  await replacePayItems(pool, merged[0].payroll_id, pay, tds, advance_recovery);
  if (advance_recovery > 0) await recoverAdvances(pool, emp.emp_id);
  return true;
}

/**
 * Processes the month's payroll of the active employees (or of employee_ids): { month, year, employee_ids }.
 * Returns { processed, skipped }.
 */
export async function processPayroll({ month, year, employee_ids }, user) {
  const pool = await getPool();
  if (!month || !year) throw new PayrollError(400, 'Month and year required');

  const period = payPeriod(month, year);

  let empFilter = "e.emp_status = 'A'";
  if (employee_ids && Array.isArray(employee_ids) && employee_ids.length > 0) {
    empFilter += ` AND e.emp_id IN (${employee_ids.join(',')})`;
  }

  const empRes = await pool.request().query(`
            SELECT e.emp_id, s.basic, s.hra, s.conveyance, s.medical, s.special_allow, s.other_allow, 
                   s.gross_monthly, s.pf_employee, s.pf_employer, s.esi_employee, s.esi_employer, s.professional_tax
            FROM emp_master e
            JOIN emp_salary_structure s ON e.emp_id = s.emp_id AND s.is_active = 1
            WHERE ${empFilter}
        `);

  let processed = 0;
  let skipped = 0;
  const processed_by = user ? user.emp_id : DEFAULT_PROCESSED_BY;

  for (const emp of empRes.recordset) {
    if (await processEmployee(pool, emp, period, processed_by)) processed++;
    else skipped++;
  }
  return { processed, skipped };
}

// ── Payslips, approval, summary, report ─────────────────────────────────────

/** One employee's payslip of a month with its pay_items (null when there is none). */
export async function getPayslip(empId, month, year) {
  const pool = await getPool();
  if (!month || !year) throw new PayrollError(400, 'Month and year are required');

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
                WHERE pm.emp_id = @empId AND pm.pay_month = @month AND pm.pay_year = @year
            `);

  if (result.recordset.length === 0) return null;

  const payslip = result.recordset[0];
  const items = await pool.request()
    .input('payrollId', sql.Int, payslip.payroll_id)
    .query("SELECT * FROM pay_items WHERE payroll_id = @payrollId");

  payslip.items = items.recordset;
  return payslip;
}

/** All payslips of an employee, newest first. */
export async function getPayslipHistory(empId) {
  const pool = await getPool();
  const result = await pool.request()
    .input('empId', sql.Int, parseInt(empId))
    .query(`SELECT pm.*, e.emp_code, e.first_name, e.last_name, d.dept_name, des.desig_name
                    FROM pay_monthly pm
                    JOIN emp_master e ON pm.emp_id = e.emp_id
                    LEFT JOIN mst_departments d ON e.dept_id = d.dept_id
                    LEFT JOIN mst_designations des ON e.desig_id = des.desig_id
                    WHERE pm.emp_id = @empId
                    ORDER BY pm.pay_year DESC, pm.pay_month DESC`);
  return result.recordset;
}

export async function approvePayroll(payrollId, user) {
  const pool = await getPool();
  const approved_by = user ? user.emp_id : DEFAULT_PROCESSED_BY;

  await pool.request()
    .input('pid', sql.Int, parseInt(payrollId))
    .input('aBy', sql.Int, approved_by)
    .query(`UPDATE pay_monthly SET status='Approved', approved_by=@aBy, approved_on=GETDATE() WHERE payroll_id=@pid`);
}

/** Totals and status counts of a month's pay_monthly rows. */
export async function getPayrollSummary(month, year) {
  const pool = await getPool();
  if (!month || !year) throw new PayrollError(400, 'Month and year required');

  const result = await pool.request()
    .input('m', sql.Int, parseInt(month))
    .input('y', sql.Int, parseInt(year))
    .query(`
                SELECT 
                    COUNT(*) as total_employees,
                    SUM(gross_earning) as total_gross,
                    SUM(total_deductions) as total_deductions,
                    SUM(net_pay) as total_net,
                    SUM(CASE WHEN status='Draft' THEN 1 ELSE 0 END) as draft_count,
                    SUM(CASE WHEN status='Approved' THEN 1 ELSE 0 END) as approved_count,
                    SUM(CASE WHEN status='Paid' THEN 1 ELSE 0 END) as paid_count
                FROM pay_monthly 
                WHERE pay_month = @m AND pay_year = @y
            `);
  return result.recordset[0];
}

/** The month's payroll rows (optional department). */
export async function getPayrollReport({ month, year, dept_id }) {
  const pool = await getPool();
  if (!month || !year) throw new PayrollError(400, 'Month and year required');

  let q = `
            SELECT pm.payroll_id, e.emp_code, e.first_name, e.last_name, d.dept_name, 
                   pm.gross_earning, pm.total_deductions, pm.net_pay, pm.status
            FROM pay_monthly pm
            JOIN emp_master e ON pm.emp_id = e.emp_id
            LEFT JOIN mst_departments d ON e.dept_id = d.dept_id
            WHERE pm.pay_month = @m AND pm.pay_year = @y
        `;
  if (dept_id) q += ` AND e.dept_id = @dept`;

  const reqPool = pool.request().input('m', sql.Int, parseInt(month)).input('y', sql.Int, parseInt(year));
  if (dept_id) reqPool.input('dept', sql.Int, parseInt(dept_id));

  const result = await reqPool.query(q);
  return result.recordset;
}
