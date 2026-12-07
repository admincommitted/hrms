const { sql, poolPromise } = require('../config/db');

exports.getAllAppraisals = async (req, res) => {
    try {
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
        res.json(result.recordset);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.updateAppraisal = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, suggested_inc_percent } = req.body;
        
        const pool = await poolPromise;
        let query = `UPDATE hr_appraisals SET `;
        let updates = [];
        let reqObject = pool.request();
        reqObject.input('id', sql.Int, id);

        if (status) {
            updates.push(`status = @status`);
            reqObject.input('status', sql.NVarChar, status);
        }
        if (suggested_inc_percent !== undefined) {
            updates.push(`suggested_inc_percent = @suggested_inc_percent`);
            reqObject.input('suggested_inc_percent', sql.Decimal(5, 2), suggested_inc_percent);
        }

        if (updates.length === 0) {
            return res.status(400).json({ msg: 'No fields to update' });
        }

        query += updates.join(', ') + ` WHERE appraisal_id = @id`;
        await reqObject.query(query);

        res.json({ msg: 'Appraisal updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.publishAppraisals = async (req, res) => {
    try {
        const pool = await poolPromise;
        
        // 1. Find all appraisals where status = 'HR APPROVED'
        const appraisalsResult = await pool.request().query(`
            SELECT appraisal_id, emp_id, suggested_inc_percent
            FROM hr_appraisals
            WHERE status = 'HR APPROVED'
        `);
        
        const appraisals = appraisalsResult.recordset;
        if (appraisals.length === 0) {
            return res.status(400).json({ msg: 'No HR APPROVED appraisals found to publish.' });
        }

        const transaction = new sql.Transaction(pool);
        await transaction.begin();
        
        try {
            // 2. Loop through them and calculate new salary
            for (let app of appraisals) {
                const emp_id = app.emp_id;
                const inc_percent = app.suggested_inc_percent;
                const multiplier = 1 + (inc_percent / 100);

                // Fetch current salary structure
                const reqCurrent = new sql.Request(transaction);
                reqCurrent.input('emp_id', sql.Int, emp_id);
                const salaryRes = await reqCurrent.query(`
                    SELECT basic, hra, conveyance as conveyance_allowance, special_allow as special_allowance
                    FROM emp_salary_structure
                    WHERE emp_id = @emp_id
                `);

                if (salaryRes.recordset.length > 0) {
                    const sal = salaryRes.recordset[0];
                    
                    // Update emp_salary_structure
                    const reqUpdateSal = new sql.Request(transaction);
                    reqUpdateSal.input('emp_id', sql.Int, emp_id);
                    reqUpdateSal.input('basic', sql.Decimal(18,2), sal.basic_salary * multiplier);
                    reqUpdateSal.input('hra', sql.Decimal(18,2), sal.hra * multiplier);
                    reqUpdateSal.input('conv', sql.Decimal(18,2), sal.conveyance_allowance * multiplier);
                    reqUpdateSal.input('special', sql.Decimal(18,2), sal.special_allowance * multiplier);
                    
                    await reqUpdateSal.query(`
                        UPDATE emp_salary_structure
                        SET basic = @basic,
                            hra = @hra,
                            conveyance = @conv,
                            special_allow = @special
                        WHERE emp_id = @emp_id
                    `);
                }
                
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
            res.json({ msg: 'Appraisals published and salaries updated successfully' });
            
        } catch (err) {
            await transaction.rollback();
            throw err;
        }

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
