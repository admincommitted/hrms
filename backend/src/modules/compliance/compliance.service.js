// Compliance: projected TDS of the active employees (and saving it in emp_tds), earned-leave encashment (and
// processing it into leave_balance / pay_encashments).
import { sql, query } from '../../config/db.js';

const MONTHS_PER_YEAR = 12;
const TDS_FIN_YEAR = '2026-2027';
// slabs: nothing up to 5 lakh, 10% from 5 to 10 lakh, 20% above 10 lakh
const SLAB_1_FROM = 500000;
const SLAB_2_FROM = 1000000;
const SLAB_1_RATE = 0.1;
const SLAB_2_RATE = 0.2;
// earned leave is leave type 3 (in the SQL); an encashed day is basic / 30
const DAYS_PER_MONTH = 30;

/** Projected yearly income and tax from the monthly gross salary. */
function projectedTax(grossMonthly) {
  const proj_income = (grossMonthly || 0) * MONTHS_PER_YEAR;
  let total_tax = 0;
  if (proj_income > SLAB_2_FROM) {
    total_tax = (SLAB_1_FROM * SLAB_1_RATE) + ((proj_income - SLAB_2_FROM) * SLAB_2_RATE);
  } else if (proj_income > SLAB_1_FROM) {
    total_tax = (proj_income - SLAB_1_FROM) * SLAB_1_RATE;
  }
  return { proj_income, total_tax };
}

const employeeName = (emp) => `${emp.first_name || ''} ${emp.last_name || ''}`.trim();

/** Earned-leave days above the carry-forward limit. */
const encashableDays = (emp) => Math.max(0, (emp.el_bal || 0) - (emp.max_carry_days || 0));

/** The projected TDS of every active employee. */
export async function getTDS() {
  const result = await query(`
            SELECT 
                e.emp_id, 
                e.emp_code, 
                e.first_name, 
                e.last_name,
                ss.gross_monthly AS gross_salary
            FROM emp_master e
            JOIN emp_salary_structure ss ON e.emp_id = ss.emp_id AND ss.effective_to IS NULL
            WHERE e.emp_status = 'A'
        `);

  return result.recordset.map((emp) => {
    const { proj_income, total_tax } = projectedTax(emp.gross_salary);
    const monthly_tds = total_tax / MONTHS_PER_YEAR;

    return {
      emp_id: emp.emp_id,
      emp_code: emp.emp_code,
      employee_name: employeeName(emp),
      proj_income,
      total_tax,
      monthly_tds: Math.round(monthly_tds),
    };
  });
}

/** Saves the projected TDS of every active employee in emp_tds (the table is created when missing). */
export async function recalculateTDS() {
  const getRes = await query(`
            SELECT 
                e.emp_id, 
                ss.gross_monthly AS gross_salary
            FROM emp_master e
            JOIN emp_salary_structure ss ON e.emp_id = ss.emp_id AND ss.effective_to IS NULL
            WHERE e.emp_status = 'A'
        `);

  const fin_year = TDS_FIN_YEAR;

  await query(`
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='emp_tds' and xtype='U')
            CREATE TABLE emp_tds (
                emp_id INT NOT NULL,
                fin_year VARCHAR(20) NOT NULL,
                proj_income DECIMAL(18,2),
                total_tax DECIMAL(18,2),
                monthly_tds DECIMAL(18,2),
                last_calculated DATETIME,
                PRIMARY KEY (emp_id, fin_year)
            )
        `);

  for (const emp of getRes.recordset) {
    const { proj_income, total_tax } = projectedTax(emp.gross_salary);
    const monthly_tds = Math.round(total_tax / MONTHS_PER_YEAR);

    await query(`
                MERGE emp_tds AS target
                USING (SELECT @emp_id AS emp_id, @fin_year AS fin_year) AS source
                ON (target.emp_id = source.emp_id AND target.fin_year = source.fin_year)
                WHEN MATCHED THEN
                    UPDATE SET proj_income = @proj_income, total_tax = @total_tax, monthly_tds = @monthly_tds, last_calculated = GETDATE()
                WHEN NOT MATCHED THEN
                    INSERT (emp_id, fin_year, proj_income, total_tax, monthly_tds, last_calculated)
                    VALUES (@emp_id, @fin_year, @proj_income, @total_tax, @monthly_tds, GETDATE());
            `, {
      emp_id: { type: sql.Int, value: emp.emp_id },
      fin_year: { type: sql.VarChar, value: fin_year },
      proj_income: { type: sql.Decimal, value: proj_income },
      total_tax: { type: sql.Decimal, value: total_tax },
      monthly_tds: { type: sql.Decimal, value: monthly_tds },
    });
  }
}

/** Earned-leave balance, carry-forward and encashment (days and amount) of every active employee. */
export async function getLeaveEncashment() {
  const result = await query(`
            SELECT 
                e.emp_id, e.emp_code, e.first_name, e.last_name,
                lb.closing_bal as el_bal,
                lt.max_carry_days,
                ss.basic as basic_salary
            FROM emp_master e
            JOIN leave_balance lb ON e.emp_id = lb.emp_id AND lb.leave_type_id = 3 AND lb.year = YEAR(GETDATE())
            JOIN mst_leave_types lt ON lt.leave_type_id = lb.leave_type_id
            JOIN emp_salary_structure ss ON e.emp_id = ss.emp_id AND ss.effective_to IS NULL
            WHERE e.emp_status = 'A'
        `);

  return result.recordset.map((emp) => {
    const carry_fwd = Math.min(emp.el_bal || 0, emp.max_carry_days || 0);
    const encash_days = encashableDays(emp);
    const encash_amount = ((emp.basic_salary || 0) / DAYS_PER_MONTH) * encash_days;

    return {
      emp_id: emp.emp_id,
      emp_code: emp.emp_code,
      employee_name: employeeName(emp),
      el_bal: emp.el_bal,
      carry_fwd,
      encash_days,
      encash_amount: Math.round(encash_amount),
    };
  });
}

/** Encashes the earned leave above the carry-forward limit (the pay_encashments table is created when missing). */
export async function processLeaveEncashment() {
  const getRes = await query(`
            SELECT 
                e.emp_id,
                lb.closing_bal as el_bal,
                lt.max_carry_days,
                ss.basic as basic_salary
            FROM emp_master e
            JOIN leave_balance lb ON e.emp_id = lb.emp_id AND lb.leave_type_id = 3 AND lb.year = YEAR(GETDATE())
            JOIN mst_leave_types lt ON lt.leave_type_id = lb.leave_type_id
            JOIN emp_salary_structure ss ON e.emp_id = ss.emp_id AND ss.effective_to IS NULL
            WHERE e.emp_status = 'A'
        `);

  await query(`
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='pay_encashments' and xtype='U')
            CREATE TABLE pay_encashments (
                encash_id INT IDENTITY(1,1) PRIMARY KEY,
                emp_id INT NOT NULL,
                amount DECIMAL(18,2),
                days DECIMAL(18,2),
                processed_date DATETIME DEFAULT GETDATE()
            )
        `);

  for (const emp of getRes.recordset) {
    const encash_days = encashableDays(emp);
    if (!(encash_days > 0)) continue;
    const encash_amount = Math.round(((emp.basic_salary || 0) / DAYS_PER_MONTH) * encash_days);

    await query(`
                    UPDATE leave_balance
                    SET closing_bal = closing_bal - @encash_days,
                        encashed = ISNULL(encashed, 0) + @encash_days
                    WHERE emp_id = @emp_id AND leave_type_id = 3 AND year = YEAR(GETDATE())
                `, {
      encash_days: { type: sql.Decimal, value: encash_days },
      emp_id: { type: sql.Int, value: emp.emp_id },
    });

    await query(`
                    INSERT INTO pay_encashments (emp_id, amount, days)
                    VALUES (@emp_id, @encash_amount, @encash_days)
                `, {
      emp_id: { type: sql.Int, value: emp.emp_id },
      encash_amount: { type: sql.Decimal, value: encash_amount },
      encash_days: { type: sql.Decimal, value: encash_days },
    });
  }
}
