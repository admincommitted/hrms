const { getPool } = require('../config/db');

exports.exportReport = async (req, res, next) => {
    try {
        const { reportType } = req.query;
        if (!reportType) {
            return res.status(400).json({ success: false, message: 'reportType query parameter is required' });
        }

        const pool = await getPool();
        let query = '';
        
        switch (reportType) {
            case 'Salary Register':
                query = `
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
                `;
                break;
            case 'Bank Transfer Advice':
                query = `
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
                `;
                break;
            case 'PF Challan Summary':
                query = `
                    IF OBJECT_ID('payroll_register', 'U') IS NOT NULL
                    BEGIN
                        SELECT emp_code, basic_salary as basic, pf_employee, pf_employer
                        FROM payroll_register
                    END
                    ELSE
                    BEGIN
                        SELECT 'No Data' AS Status
                    END
                `;
                break;
            case 'ESI Contribution':
                query = `
                    IF OBJECT_ID('payroll_register', 'U') IS NOT NULL
                    BEGIN
                        SELECT emp_code, gross_salary as gross, esi_employee, esi_employer
                        FROM payroll_register
                    END
                    ELSE
                    BEGIN
                        SELECT 'No Data' AS Status
                    END
                `;
                break;
            case 'TDS Deduction Report':
                query = `
                    IF OBJECT_ID('emp_tds', 'U') IS NOT NULL
                    BEGIN
                        SELECT emp_code, proj_income, total_tax, monthly_tds
                        FROM emp_tds
                    END
                    ELSE
                    BEGIN
                        SELECT 'No Data' AS Status
                    END
                `;
                break;
            case 'Monthly Attendance':
                query = `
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
                `;
                break;
            case 'Leave Balance':
                query = `
                    IF OBJECT_ID('leave_balance', 'U') IS NOT NULL
                    BEGIN
                        SELECT emp_code, CL, SL, EL FROM leave_balance
                    END
                    ELSE
                    BEGIN
                        SELECT emp_code, leave_balance_cl AS CL, leave_balance_sl AS SL, leave_balance_el AS EL FROM emp_master
                    END
                `;
                break;
            case 'Headcount & Attrition':
                query = `
                    SELECT emp_code, first_name + ' ' + last_name AS name, dept_name, desig_name, joining_date, emp_status
                    FROM emp_master
                `;
                break;
            case 'Asset Allocation':
                query = `
                    IF OBJECT_ID('hr_emp_assets', 'U') IS NOT NULL
                    BEGIN
                        SELECT emp_code, asset_type, asset_details, issue_date
                        FROM hr_emp_assets
                    END
                    ELSE
                    BEGIN
                        SELECT 'No Data' AS Status
                    END
                `;
                break;
            default:
                return res.status(400).json({ success: false, message: 'Invalid report type' });
        }

        const result = await pool.request().query(query);
        const data = result.recordset;
        
        if (!data || data.length === 0) {
            return res.status(200).send('No data available');
        }

        const headers = Object.keys(data[0]);
        let csvString = headers.join(',') + '\\n';
        
        data.forEach(row => {
            const values = headers.map(header => {
                let val = row[header];
                if (val === null || val === undefined) {
                    val = '';
                }
                if (typeof val === 'string') {
                    // escape quotes and wrap in quotes
                    val = '"' + val.replace(/"/g, '""') + '"';
                }
                return val;
            });
            csvString += values.join(',') + '\\n';
        });

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${reportType.replace(/ /g, '_')}_Report.csv"`);
        res.send(csvString);

    } catch (err) {
        console.error('Error generating report:', err);
        next(err);
    }
};
