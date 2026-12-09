// HR automations: the on/off switches (AppSettings) and the two manual runs - birthday wishes and confirmation
// letters (probation ends today → emp_status 'Confirmed'). The runs only log who they would write to.
import { getPool } from '../../config/db.js';

const BIRTHDAY_KEY = 'AUTO_BIRTHDAY_WISHES';
const CONFIRMATION_KEY = 'AUTO_CONFIRMATION_LETTERS';

/** An on/off setting: true only when AppSettings holds 'true'. */
async function getSettingValue(pool, key) {
  const result = await pool.request()
    .input('key', key)
    .query(`SELECT value FROM AppSettings WHERE [key] = @key`);
  if (result.recordset.length > 0) {
    return result.recordset[0].value === 'true';
  }
  return false;
}

/** Store an on/off setting as 'true' / 'false' (insert the key when it is not there yet). */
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

const fullNames = (rows) => rows.map((e) => `${e.first_name || ''} ${e.last_name || ''}`.trim());

export async function getSettings() {
  const pool = await getPool();
  const birthdayWishes = await getSettingValue(pool, BIRTHDAY_KEY);
  const confirmationLetters = await getSettingValue(pool, CONFIRMATION_KEY);
  return { birthdayWishes, confirmationLetters };
}

export async function saveSettings(birthdayWishes, confirmationLetters) {
  const pool = await getPool();
  await setSettingValue(pool, BIRTHDAY_KEY, birthdayWishes);
  await setSettingValue(pool, CONFIRMATION_KEY, confirmationLetters);
}

/** The names of the active employees whose birthday is today. */
export async function runBirthdays() {
  const pool = await getPool();
  const result = await pool.request().query(`
            SELECT emp_code, first_name, last_name 
            FROM emp_master 
            WHERE MONTH(dob) = MONTH(GETDATE()) 
              AND DAY(dob) = DAY(GETDATE())
              AND is_active = 1
        `);

  const employees = fullNames(result.recordset);
  console.log(`[Automation] Birthday wishes sent to: ${employees.length ? employees.join(', ') : 'None'}`);
  return employees;
}

/** Confirm the active employees whose probation ends today; returns their names. */
export async function runConfirmations() {
  const pool = await getPool();

  // Find employees with probation ending today
  const result = await pool.request().query(`
            SELECT emp_code, first_name, last_name 
            FROM emp_master 
            WHERE CAST(probation_end AS DATE) = CAST(GETDATE() AS DATE)
              AND is_active = 1
              AND emp_status != 'Confirmed'
        `);

  const employees = fullNames(result.recordset);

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
  return employees;
}
