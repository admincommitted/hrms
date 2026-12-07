const sql = require('mssql');
const db = require('../config/db');

exports.getDraftPayroll = async (req, res) => {
    try {
        const pool = await db.getPool();
        const { month, year } = req.query;
        if (!month || !year) return res.status(400).json({ success: false, message: 'Month and year required' });

        const m = parseInt(month);
        const y = parseInt(year);
        const total_days = new Date(y, m, 0).getDate();
        
        const firstDay = `${y}-${String(m).padStart(2, '0')}-01`;
        const lastDay = `${y}-${String(m).padStart(2, '0')}-${total_days}`;
        const fy = m > 3 ? `${y}-${(y+1).toString().slice(-2)}` : `${y-1}-${y.toString().slice(-2)}`;

        const empRes = await pool.request().query(`
            SELECT e.emp_id, e.emp_code, e.first_name, e.last_name, 
                   s.basic, s.hra, s.conveyance, s.medical, s.special_allow, s.other_allow, 
                   s.gross_monthly, s.pf_employee, s.pf_employer, s.esi_employee, s.esi_employer, s.professional_tax
            FROM emp_master e
            JOIN emp_salary_structure s ON e.emp_id = s.emp_id AND s.is_active = 1
            WHERE e.emp_status = 'A'
        `);

        const payrollData = [];
        
        for (const emp of empRes.recordset) {
            const attRes = await pool.request()
                .input('empId', sql.Int, emp.emp_id)
                .input('start', sql.Date, firstDay)
                .input('end', sql.Date, lastDay)
                .query(`
                    SELECT COUNT(*) as paid_days, ISNULL(SUM(ot_mins), 0) as ot_mins
                    FROM att_daily 
                    WHERE emp_id = @empId AND att_date BETWEEN @start AND @end
                    AND att_status IN ('Present','Late','Leave','Holiday','Weekend')
                `);
            
            const paid_days = attRes.recordset[0].paid_days || 0;
            const ot_mins = attRes.recordset[0].ot_mins || 0;
            const lop_days = total_days - paid_days;
            const leave_days = 0; 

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
            const ot_amount = Math.round((((emp.basic || 0) / 26 / 8) * ot_hours * 2) * 100) / 100;

            const pf_emp = emp.pf_employee || 0;
            const esi_emp = emp.esi_employee || 0;
            const pt = emp.professional_tax || 0;

            const advRes = await pool.request()
                .input('empId', sql.Int, emp.emp_id)
                .query(`
                    SELECT ISNULL(SUM(monthly_recovery), 0) as total_recovery 
                    FROM pay_advances 
                    WHERE emp_id = @empId AND status = 'Approved' AND balance_amount > 0
                `);
            const advance_recovery = advRes.recordset[0].total_recovery;

            const tdsRes = await pool.request()
                .input('empId', sql.Int, emp.emp_id)
                .input('fy', sql.VarChar, fy)
                .query(`SELECT ISNULL(monthly_tds, 0) as tds FROM emp_tds WHERE emp_id = @empId AND fy = @fy`);
            const tds = tdsRes.recordset.length > 0 ? tdsRes.recordset[0].tds : 0;
            const other_deductions = 0;

            const total_deductions = pf_emp + esi_emp + pt + advance_recovery + tds + other_deductions;
            const net_pay = gross_earning + ot_amount - total_deductions;

            const existRes = await pool.request()
                .input('empId', sql.Int, emp.emp_id)
                .input('m', sql.Int, m)
                .input('y', sql.Int, y)
                .query(`SELECT status, payroll_id FROM pay_monthly WHERE emp_id = @empId AND pay_month = @m AND pay_year = @y`);
            
            const status = existRes.recordset.length > 0 ? existRes.recordset[0].status : 'Not Processed';
            const payroll_id = existRes.recordset.length > 0 ? existRes.recordset[0].payroll_id : null;

            payrollData.push({
                payroll_id, emp_id: emp.emp_id, emp_code: emp.emp_code, first_name: emp.first_name, last_name: emp.last_name,
                pay_month: m, pay_year: y, total_days, paid_days, lop_days, leave_days, ot_mins, ot_amount,
                basic: b_basic, hra: b_hra, conveyance: b_conveyance, medical: b_medical, special_allow: b_special, other_allow: b_other,
                gross_earning, pf_employee: pf_emp, pf_employer: emp.pf_employer, esi_employee: esi_emp, professional_tax: pt, tds, advance_recovery, other_deductions,
                total_deductions, net_pay, status
            });
        }
        return res.json({ success: true, data: payrollData });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

exports.processPayroll = async (req, res) => {
    try {
        const pool = await db.getPool();
        const { month, year, employee_ids } = req.body;
        if (!month || !year) return res.status(400).json({ success: false, message: 'Month and year required' });
        
        const m = parseInt(month);
        const y = parseInt(year);
        const total_days = new Date(y, m, 0).getDate();
        
        const firstDay = `${y}-${String(m).padStart(2, '0')}-01`;
        const lastDay = `${y}-${String(m).padStart(2, '0')}-${total_days}`;
        const fy = m > 3 ? `${y}-${(y+1).toString().slice(-2)}` : `${y-1}-${y.toString().slice(-2)}`;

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

        let processed = 0, skipped = 0;
        const processed_by = req.user ? req.user.emp_id : 1;

        for (const emp of empRes.recordset) {
            const attRes = await pool.request()
                .input('empId', sql.Int, emp.emp_id)
                .input('start', sql.Date, firstDay)
                .input('end', sql.Date, lastDay)
                .query(`
                    SELECT COUNT(*) as paid_days, ISNULL(SUM(ot_mins), 0) as ot_mins
                    FROM att_daily 
                    WHERE emp_id = @empId AND att_date BETWEEN @start AND @end
                    AND att_status IN ('Present','Late','Leave','Holiday','Weekend')
                `);
            
            const paid_days = attRes.recordset[0].paid_days || 0;
            const ot_mins = attRes.recordset[0].ot_mins || 0;
            const lop_days = total_days - paid_days;
            const leave_days = 0;

            const factor = total_days > 0 ? (paid_days / total_days) : 0;
            const calc = (val) => Math.round((val || 0) * factor * 100) / 100;

            const b_basic = calc(emp.basic), b_hra = calc(emp.hra), b_conveyance = calc(emp.conveyance), b_medical = calc(emp.medical), b_special = calc(emp.special_allow), b_other = calc(emp.other_allow);
            const gross_earning = b_basic + b_hra + b_conveyance + b_medical + b_special + b_other;

            const ot_hours = ot_mins / 60;
            const ot_amount = Math.round((((emp.basic || 0) / 26 / 8) * ot_hours * 2) * 100) / 100;

            const pf_emp = emp.pf_employee || 0, esi_emp = emp.esi_employee || 0, pt = emp.professional_tax || 0;

            const advRes = await pool.request().input('empId', sql.Int, emp.emp_id).query(`SELECT ISNULL(SUM(monthly_recovery), 0) as total_recovery FROM pay_advances WHERE emp_id = @empId AND status = 'Approved' AND balance_amount > 0`);
            const advance_recovery = advRes.recordset[0].total_recovery;

            const tdsRes = await pool.request().input('empId', sql.Int, emp.emp_id).input('fy', sql.VarChar, fy).query(`SELECT ISNULL(monthly_tds, 0) as tds FROM emp_tds WHERE emp_id = @empId AND fy = @fy`);
            const tds = tdsRes.recordset.length > 0 ? tdsRes.recordset[0].tds : 0;
            const other_deductions = 0;

            const total_deductions = pf_emp + esi_emp + pt + advance_recovery + tds + other_deductions;
            const net_pay = gross_earning + ot_amount - total_deductions;

            const mergeRes = await pool.request()
                .input('empId', sql.Int, emp.emp_id).input('m', sql.Int, m).input('y', sql.Int, y).input('totalDays', sql.Int, total_days)
                .input('paidDays', sql.Decimal(5,2), paid_days).input('lopDays', sql.Decimal(5,2), lop_days).input('leaveDays', sql.Decimal(5,2), leave_days)
                .input('otMins', sql.Int, ot_mins).input('otAmt', sql.Decimal(10,2), ot_amount)
                .input('basic', sql.Decimal(10,2), b_basic).input('hra', sql.Decimal(10,2), b_hra).input('conv', sql.Decimal(10,2), b_conveyance)
                .input('med', sql.Decimal(10,2), b_medical).input('spl', sql.Decimal(10,2), b_special).input('oth', sql.Decimal(10,2), b_other)
                .input('gross', sql.Decimal(10,2), gross_earning).input('pfE', sql.Decimal(10,2), pf_emp).input('pfR', sql.Decimal(10,2), emp.pf_employer || 0)
                .input('esi', sql.Decimal(10,2), esi_emp).input('pt', sql.Decimal(10,2), pt).input('tds', sql.Decimal(10,2), tds).input('adv', sql.Decimal(10,2), advance_recovery)
                .input('othDed', sql.Decimal(10,2), other_deductions).input('totDed', sql.Decimal(10,2), total_deductions).input('net', sql.Decimal(10,2), net_pay).input('pBy', sql.Int, processed_by)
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

            if (mergeRes.recordset && mergeRes.recordset.length > 0) {
                const pid = mergeRes.recordset[0].payroll_id;
                await pool.request().input('pid', sql.Int, pid).query("DELETE FROM pay_items WHERE payroll_id = @pid");

                const itemsToInsert = [
                    { comp_type: 'EARNING', amount: b_basic }, { comp_type: 'EARNING', amount: b_hra }, { comp_type: 'EARNING', amount: b_conveyance },
                    { comp_type: 'EARNING', amount: b_medical }, { comp_type: 'EARNING', amount: b_special }, { comp_type: 'EARNING', amount: b_other },
                    { comp_type: 'DEDUCTION', amount: pf_emp }, { comp_type: 'DEDUCTION', amount: esi_emp }, { comp_type: 'DEDUCTION', amount: pt },
                    { comp_type: 'DEDUCTION', amount: tds }, { comp_type: 'DEDUCTION', amount: advance_recovery }
                ].filter(i => i.amount > 0);

                for (let i = 0; i < itemsToInsert.length; i++) {
                    await pool.request().input('pid', sql.Int, pid).input('ct', sql.VarChar, itemsToInsert[i].comp_type).input('amt', sql.Decimal(10,2), itemsToInsert[i].amount)
                        .query(`INSERT INTO pay_items (payroll_id, comp_type, amount) VALUES (@pid, @ct, @amt)`);
                }

                if (advance_recovery > 0) {
                    const activeAdv = await pool.request().input('empId', sql.Int, emp.emp_id).query(`SELECT advance_id, monthly_recovery FROM pay_advances WHERE emp_id = @empId AND status = 'Approved' AND balance_amount > 0`);
                    for (let adv of activeAdv.recordset) {
                        await pool.request().input('advId', sql.Int, adv.advance_id).input('rec', sql.Decimal(10,2), adv.monthly_recovery).query(`UPDATE pay_advances SET recovered_amount = ISNULL(recovered_amount,0) + @rec, balance_amount = balance_amount - @rec WHERE advance_id = @advId`);
                    }
                }
                processed++;
            } else {
                skipped++;
            }
        }
        return res.json({ success: true, data: { processed, skipped } });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

exports.getPayslip = async (req, res) => {
    try {
        const pool = await db.getPool();
        const { empId } = req.params;
        const { month, year } = req.query;
        if (!month || !year) return res.status(400).json({ success: false, message: 'Month and year are required' });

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
        
        if (result.recordset.length === 0) return res.json({ success: true, data: null });
        
        const payslip = result.recordset[0];
        const items = await pool.request()
            .input('payrollId', sql.Int, payslip.payroll_id)
            .query("SELECT * FROM pay_items WHERE payroll_id = @payrollId");
            
        payslip.items = items.recordset;
        return res.json({ success: true, data: payslip });
    } catch(err) {
        return res.status(500).json({ success: false, data: null });
    }
};

exports.getPayslipHistory = async (req, res) => {
    try {
        const pool = await db.getPool();
        const { empId } = req.params;
        const result = await pool.request()
            .input('empId', sql.Int, parseInt(empId))
            .query(`SELECT pm.*, e.emp_code, e.first_name, e.last_name, d.dept_name, des.desig_name
                    FROM pay_monthly pm
                    JOIN emp_master e ON pm.emp_id = e.emp_id
                    LEFT JOIN mst_departments d ON e.dept_id = d.dept_id
                    LEFT JOIN mst_designations des ON e.desig_id = des.desig_id
                    WHERE pm.emp_id = @empId
                    ORDER BY pm.pay_year DESC, pm.pay_month DESC`);
        return res.json({ success: true, data: result.recordset });
    } catch(err) {
        return res.status(500).json({ success: false, data: [] });
    }
};

exports.approvePayroll = async (req, res) => {
    try {
        const pool = await db.getPool();
        const { payrollId } = req.params;
        const approved_by = req.user ? req.user.emp_id : 1;

        await pool.request()
            .input('pid', sql.Int, parseInt(payrollId))
            .input('aBy', sql.Int, approved_by)
            .query(`UPDATE pay_monthly SET status='Approved', approved_by=@aBy, approved_on=GETDATE() WHERE payroll_id=@pid`);

        return res.json({ success: true, message: 'Payroll approved' });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

exports.getPayrollSummary = async (req, res) => {
    try {
        const pool = await db.getPool();
        const { month, year } = req.query;
        if (!month || !year) return res.status(400).json({ success: false, message: 'Month and year required' });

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
        return res.json({ success: true, data: result.recordset[0] });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

exports.getPayrollReport = async (req, res) => {
    try {
        const pool = await db.getPool();
        const { month, year, dept_id } = req.query;
        if (!month || !year) return res.status(400).json({ success: false, message: 'Month and year required' });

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
        return res.json({ success: true, data: result.recordset });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};
