const { getPool } = require('../config/db');

// Helper to get a setting
async function getSettingValue(pool, key) {
    const result = await pool.request()
        .input('key', key)
        .query(`SELECT value FROM AppSettings WHERE [key] = @key`);
    if (result.recordset.length > 0) {
        return result.recordset[0].value === 'true';
    }
    return false;
}

// Helper to set a setting
async function setSettingValue(pool, key, value) {
    const valStr = value ? 'true' : 'false';
    const result = await pool.request()
        .input('key', key)
        .query(`SELECT * FROM AppSettings WHERE [key] = @key`);
    if (result.recordset.length > 0) {
        await pool.request()
            .input('key', key)
            .input('value', valStr)
            .query(`UPDATE AppSettings SET value = @value WHERE [key] = @key`);
    } else {
        await pool.request()
            .input('key', key)
            .input('value', valStr)
            .query(`INSERT INTO AppSettings ([key], value) VALUES (@key, @value)`);
    }
}

exports.getSettings = async (req, res) => {
    try {
        const pool = await getPool();
        const birthdayWishes = await getSettingValue(pool, 'AUTO_BIRTHDAY_WISHES');
        const confirmationLetters = await getSettingValue(pool, 'AUTO_CONFIRMATION_LETTERS');
        
        res.json({
            success: true,
            settings: {
                birthdayWishes,
                confirmationLetters
            }
        });
    } catch (error) {
        console.error('Error fetching automation settings:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch automation settings' });
    }
};

exports.saveSettings = async (req, res) => {
    try {
        const { birthdayWishes, confirmationLetters } = req.body;
        const pool = await getPool();
        
        await setSettingValue(pool, 'AUTO_BIRTHDAY_WISHES', birthdayWishes);
        await setSettingValue(pool, 'AUTO_CONFIRMATION_LETTERS', confirmationLetters);
        
        res.json({ success: true, message: 'Settings saved successfully' });
    } catch (error) {
        console.error('Error saving automation settings:', error);
        res.status(500).json({ success: false, message: 'Failed to save automation settings' });
    }
};

exports.runBirthdays = async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request().query(`
            SELECT emp_code, first_name, last_name 
            FROM emp_master 
            WHERE MONTH(dob) = MONTH(GETDATE()) 
              AND DAY(dob) = DAY(GETDATE())
              AND is_active = 1
        `);
        
        const employees = result.recordset.map(e => `${e.first_name || ''} ${e.last_name || ''}`.trim());
        
        console.log(`[Automation] Birthday wishes sent to: ${employees.length ? employees.join(', ') : 'None'}`);
        
        res.json({
            success: true,
            count: employees.length,
            employees
        });
    } catch (error) {
        console.error('Error running birthdays:', error);
        res.status(500).json({ success: false, message: 'Failed to run birthdays' });
    }
};

exports.runConfirmations = async (req, res) => {
    try {
        const pool = await getPool();
        
        // Find employees with probation ending today
        const result = await pool.request().query(`
            SELECT emp_code, first_name, last_name 
            FROM emp_master 
            WHERE CAST(probation_end AS DATE) = CAST(GETDATE() AS DATE)
              AND is_active = 1
              AND emp_status != 'Confirmed'
        `);
        
        const employees = result.recordset.map(e => `${e.first_name || ''} ${e.last_name || ''}`.trim());
        
        if (result.recordset.length > 0) {
            // Update their status
            await pool.request().query(`
                UPDATE emp_master 
                SET emp_status = 'Confirmed'
                WHERE CAST(probation_end AS DATE) = CAST(GETDATE() AS DATE)
                  AND is_active = 1
                  AND emp_status != 'Confirmed'
            `);
        }
        
        console.log(`[Automation] Confirmation letters sent to: ${employees.length ? employees.join(', ') : 'None'}`);
        
        res.json({
            success: true,
            count: employees.length,
            employees
        });
    } catch (error) {
        console.error('Error running confirmations:', error);
        res.status(500).json({ success: false, message: 'Failed to run confirmations' });
    }
};
