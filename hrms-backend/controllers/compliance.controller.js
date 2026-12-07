'use strict';

const { sql, query } = require('../config/db');

exports.getTDS = async (req, res) => {
    try {
        const result = await query(`
            SELECT 
                e.emp_id, 
                e.emp_code, 
                e.first_name, 
                e.last_name,
                ss.gross_salary
            FROM emp_master e
            JOIN emp_salary_structure ss ON e.emp_id = ss.emp_id AND ss.effective_to IS NULL
            WHERE e.status = 'Active'
        `);

        const data = result.recordset.map(emp => {
            const proj_income = (emp.gross_salary || 0) * 12;
            let total_tax = 0;
            if (proj_income > 1000000) {
                total_tax = (500000 * 0.1) + ((proj_income - 1000000) * 0.2);
            } else if (proj_income > 500000) {
                total_tax = (proj_income - 500000) * 0.1;
            }
            const monthly_tds = total_tax / 12;

            return {
                emp_id: emp.emp_id,
                emp_code: emp.emp_code,
                employee_name: `${emp.first_name || ''} ${emp.last_name || ''}`.trim(),
                proj_income,
                total_tax,
                monthly_tds: Math.round(monthly_tds)
            };
        });

        res.json({ success: true, data });
    } catch (err) {
        console.error('TDS Get Error:', err);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.recalculateTDS = async (req, res) => {
    try {
        const getRes = await query(`
            SELECT 
                e.emp_id, 
                ss.gross_salary
            FROM emp_master e
            JOIN emp_salary_structure ss ON e.emp_id = ss.emp_id AND ss.effective_to IS NULL
            WHERE e.status = 'Active'
        `);

        const fin_year = '2026-2027';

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
            const proj_income = (emp.gross_salary || 0) * 12;
            let total_tax = 0;
            if (proj_income > 1000000) {
                total_tax = (500000 * 0.1) + ((proj_income - 1000000) * 0.2);
            } else if (proj_income > 500000) {
                total_tax = (proj_income - 500000) * 0.1;
            }
            const monthly_tds = Math.round(total_tax / 12);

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
                monthly_tds: { type: sql.Decimal, value: monthly_tds }
            });
        }

        res.json({ success: true, message: 'TDS recalculated successfully.' });
    } catch (err) {
        console.error('TDS Recalc Error:', err);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.getLeaveEncashment = async (req, res) => {
    try {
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
            WHERE e.status = 'Active'
        `);

        const data = result.recordset.map(emp => {
            const carry_fwd = Math.min(emp.el_bal || 0, emp.max_carry_days || 0);
            const encash_days = Math.max(0, (emp.el_bal || 0) - (emp.max_carry_days || 0));
            const encash_amount = ((emp.basic_salary || 0) / 30) * encash_days;

            return {
                emp_id: emp.emp_id,
                emp_code: emp.emp_code,
                employee_name: `${emp.first_name || ''} ${emp.last_name || ''}`.trim(),
                el_bal: emp.el_bal,
                carry_fwd,
                encash_days,
                encash_amount: Math.round(encash_amount)
            };
        });

        res.json({ success: true, data });
    } catch (err) {
        console.error('Leave Encashment Get Error:', err);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.processLeaveEncashment = async (req, res) => {
    try {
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
            WHERE e.status = 'Active'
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
            const encash_days = Math.max(0, (emp.el_bal || 0) - (emp.max_carry_days || 0));
            if (encash_days > 0) {
                const encash_amount = Math.round(((emp.basic_salary || 0) / 30) * encash_days);

                await query(`
                    UPDATE leave_balance
                    SET closing_bal = closing_bal - @encash_days,
                        encashed = ISNULL(encashed, 0) + @encash_days
                    WHERE emp_id = @emp_id AND leave_type_id = 3 AND year = YEAR(GETDATE())
                `, {
                    encash_days: { type: sql.Decimal, value: encash_days },
                    emp_id: { type: sql.Int, value: emp.emp_id }
                });

                await query(`
                    INSERT INTO pay_encashments (emp_id, amount, days)
                    VALUES (@emp_id, @encash_amount, @encash_days)
                `, {
                    emp_id: { type: sql.Int, value: emp.emp_id },
                    encash_amount: { type: sql.Decimal, value: encash_amount },
                    encash_days: { type: sql.Decimal, value: encash_days }
                });
            }
        }

        res.json({ success: true, message: 'Leave encashment processed successfully.' });
    } catch (err) {
        console.error('Leave Encashment Process Error:', err);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};
