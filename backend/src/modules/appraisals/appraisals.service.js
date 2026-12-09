// Appraisals (hr_appraisals): the HR list, edits of status / increment, and publishing the HR APPROVED ones
// (salary structure × (1 + increment %), then status PUBLISHED) in one transaction.
import { sql, poolPromise } from '../../config/db.js';

/** Every appraisal with the employee's code, name and department. */
export async function getAllAppraisals() {
  const pool = await poolPromise;
  const result = await pool.request().query(`
            SELECT a.appraisal_id, a.emp_id, a.cycle_name, a.self_rating, a.manager_rating, 
                   a.suggested_inc_percent, a.status,
                   e.full_name as first_name, '' as last_name, e.emp_code,
                   d.dept_name as department_name
            FROM hr_appraisals a
            INNER JOIN emp_master e ON a.emp_id = e.emp_id
            LEFT JOIN mst_departments d ON e.dept_id = d.dept_id
        `);
  return result.recordset;
}

/** Change status and / or suggested_inc_percent; false when neither was given (nothing is written). */
export async function updateAppraisal(id, { status, suggested_inc_percent }) {
  const pool = await poolPromise;
  let query = `UPDATE hr_appraisals SET `;
  const updates = [];
  const reqObject = pool.request();
  reqObject.input('id', sql.Int, id);

  if (status) {
    updates.push(`status = @status`);
    reqObject.input('status', sql.NVarChar, status);
  }
  if (suggested_inc_percent !== undefined) {
    updates.push(`suggested_inc_percent = @suggested_inc_percent`);
    reqObject.input('suggested_inc_percent', sql.Decimal(5, 2), suggested_inc_percent);
  }

  if (updates.length === 0) return false;

  query += updates.join(', ') + ` WHERE appraisal_id = @id`;
  await reqObject.query(query);
  return true;
}

/** Raise the salary structure of one employee by the multiplier (when the employee has one). */
async function raiseSalary(transaction, empId, multiplier) {
  // Fetch current salary structure
  const reqCurrent = new sql.Request(transaction);
  reqCurrent.input('emp_id', sql.Int, empId);
  const salaryRes = await reqCurrent.query(`
                    SELECT basic, hra, conveyance as conveyance_allowance, special_allow as special_allowance
                    FROM emp_salary_structure
                    WHERE emp_id = @emp_id
                `);
  if (salaryRes.recordset.length === 0) return;

  const sal = salaryRes.recordset[0];
  const reqUpdateSal = new sql.Request(transaction);
  reqUpdateSal.input('emp_id', sql.Int, empId);
  // NB: the SELECT names the column "basic", so sal.basic_salary is undefined (kept as it was)
  reqUpdateSal.input('basic', sql.Decimal(18, 2), sal.basic_salary * multiplier);
  reqUpdateSal.input('hra', sql.Decimal(18, 2), sal.hra * multiplier);
  reqUpdateSal.input('conv', sql.Decimal(18, 2), sal.conveyance_allowance * multiplier);
  reqUpdateSal.input('special', sql.Decimal(18, 2), sal.special_allowance * multiplier);

  await reqUpdateSal.query(`
                        UPDATE emp_salary_structure
                        SET basic = @basic,
                            hra = @hra,
                            conveyance = @conv,
                            special_allow = @special
                        WHERE emp_id = @emp_id
                    `);
}

/** Publish every HR APPROVED appraisal; false when there is none. All or nothing (one transaction). */
export async function publishAppraisals() {
  const pool = await poolPromise;

  // 1. Find all appraisals where status = 'HR APPROVED'
  const appraisalsResult = await pool.request().query(`
            SELECT appraisal_id, emp_id, suggested_inc_percent
            FROM hr_appraisals
            WHERE status = 'HR APPROVED'
        `);

  const appraisals = appraisalsResult.recordset;
  if (appraisals.length === 0) return false;

  const transaction = new sql.Transaction(pool);
  await transaction.begin();

  try {
    // 2. Loop through them and calculate new salary
    for (const app of appraisals) {
      const multiplier = 1 + (app.suggested_inc_percent / 100);
      await raiseSalary(transaction, app.emp_id, multiplier);

      // Update hr_appraisals setting status = 'PUBLISHED'
      const reqUpdateApp = new sql.Request(transaction);
      reqUpdateApp.input('appraisal_id', sql.Int, app.appraisal_id);
      await reqUpdateApp.query(`
                    UPDATE hr_appraisals
                    SET status = 'PUBLISHED'
                    WHERE appraisal_id = @appraisal_id
                `);
    }

    await transaction.commit();
    return true;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}
