// HR report exports: one SQL per report type (each falls back when its table is missing), and the rows as CSV text.
import { getPool } from '../../config/db.js';

/** A failure the controller answers with its status and message (400). */
export class ReportError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const REPORT_QUERIES = new Map([
  ['Salary Register', `
                    IF OBJECT_ID('payroll_register', 'U') IS NOT NULL
                    BEGIN
                        SELECT p.*, e.first_name + ' ' + e.last_name AS employee_name
                        FROM payroll_register p
                        LEFT JOIN emp_master e ON p.emp_code = e.emp_code
                    END
                    ELSE IF OBJECT_ID('pay_monthly', 'U') IS NOT NULL
                    BEGIN
                        SELECT p.*, e.first_name + ' ' + e.last_name AS employee_name
                        FROM pay_monthly p
                        LEFT JOIN emp_master e ON p.emp_code = e.emp_code
                    END
                    ELSE
                    BEGIN
                        SELECT 'No data' AS data
                    END
                `],
  ['Bank Transfer Advice', `
                    IF OBJECT_ID('payroll_register', 'U') IS NOT NULL
                    BEGIN
                        SELECT e.emp_code, e.first_name + ' ' + e.last_name AS name, e.account_number, e.ifsc_code, p.net_pay
                        FROM emp_master e
                        JOIN payroll_register p ON e.emp_code = p.emp_code
                    END
                    ELSE
                    BEGIN
                        SELECT e.emp_code, e.first_name + ' ' + e.last_name AS name, e.account_number, e.ifsc_code, 0 AS net_pay
                        FROM emp_master e
                    END
                `],
  ['PF Challan Summary', `
                    IF OBJECT_ID('payroll_register', 'U') IS NOT NULL
                    BEGIN
                        SELECT emp_code, basic_salary as basic, pf_employee, pf_employer
                        FROM payroll_register
                    END
                    ELSE
                    BEGIN
                        SELECT 'No Data' AS Status
                    END
                `],
  ['ESI Contribution', `
                    IF OBJECT_ID('payroll_register', 'U') IS NOT NULL
                    BEGIN
                        SELECT emp_code, gross_salary as gross, esi_employee, esi_employer
                        FROM payroll_register
                    END
                    ELSE
                    BEGIN
                        SELECT 'No Data' AS Status
                    END
                `],
  ['TDS Deduction Report', `
                    IF OBJECT_ID('emp_tds', 'U') IS NOT NULL
                    BEGIN
                        SELECT emp_code, proj_income, total_tax, monthly_tds
                        FROM emp_tds
                    END
                    ELSE
                    BEGIN
                        SELECT 'No Data' AS Status
                    END
                `],
  ['Monthly Attendance', `
                    IF OBJECT_ID('att_daily', 'U') IS NOT NULL
                    BEGIN
                        SELECT emp_code, 
                               SUM(CASE WHEN status = 'P' THEN 1 ELSE 0 END) AS P,
                               SUM(CASE WHEN status = 'A' THEN 1 ELSE 0 END) AS A,
                               SUM(CASE WHEN status = 'L' THEN 1 ELSE 0 END) AS L,
                               SUM(CASE WHEN status = 'WO' THEN 1 ELSE 0 END) AS WO,
                               SUM(CASE WHEN status = 'LT' THEN 1 ELSE 0 END) AS LT
                        FROM att_daily
                        GROUP BY emp_code
                    END
                    ELSE
                    BEGIN
                        SELECT 'No Data' AS Status
                    END
                `],
  ['Leave Balance', `
                    IF OBJECT_ID('leave_balance', 'U') IS NOT NULL
                    BEGIN
                        SELECT emp_code, CL, SL, EL FROM leave_balance
                    END
                    ELSE
                    BEGIN
                        SELECT emp_code, leave_balance_cl AS CL, leave_balance_sl AS SL, leave_balance_el AS EL FROM emp_master
                    END
                `],
  ['Headcount & Attrition', `
                    SELECT emp_code, first_name + ' ' + last_name AS name, dept_name, desig_name, joining_date, emp_status
                    FROM emp_master
                `],
  ['Asset Allocation', `
                    IF OBJECT_ID('hr_emp_assets', 'U') IS NOT NULL
                    BEGIN
                        SELECT emp_code, asset_type, asset_details, issue_date
                        FROM hr_emp_assets
                    END
                    ELSE
                    BEGIN
                        SELECT 'No Data' AS Status
                    END
                `],
]);

/** The rows of a report type (?reportType=Salary+Register ...). */
export async function getReportRows(reportType) {
  if (!reportType) throw new ReportError(400, 'reportType query parameter is required');

  const pool = await getPool();
  const query = REPORT_QUERIES.get(reportType);
  if (!query) throw new ReportError(400, 'Invalid report type');

  const result = await pool.request().query(query);
  return result.recordset;
}

/** A CSV value: strings quoted (inner quotes doubled; null is an empty string ""), everything else as it is. */
function csvValue(value) {
  const val = value === null || value === undefined ? '' : value;
  return typeof val === 'string' ? '"' + val.replace(/"/g, '""') + '"' : val;
}

/** Header line and one line per row (the line break is the two characters backslash + n, as the screens get it). */
export function reportCsv(data) {
  const headers = Object.keys(data[0]);
  let csvString = headers.join(',') + '\\n';
  data.forEach((row) => {
    csvString += headers.map((header) => csvValue(row[header])).join(',') + '\\n';
  });
  return csvString;
}

export const reportFileName = (reportType) => `${reportType.replace(/ /g, '_')}_Report.csv`;
