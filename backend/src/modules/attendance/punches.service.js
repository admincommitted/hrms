// Punch entries: a manual punch by HR and the punch a biometric device sends. Both go to att_raw_punches and then
// (re)compute the day's att_daily row.
import { sql, getPool } from '../../config/db.js';
import { helpers } from '../../utils/index.js';
import { AttendanceError } from './attendance.helpers.js';
import { processDailyRecord } from './dailyRecord.service.js';

const { localYMD } = helpers;

const PUNCH_TYPES = ['IN', 'OUT'];
const RAW_DATA_MAX_LENGTH = 500;

async function findEmployeeById(pool, empId) {
  const emp = await pool.request().input('empId', sql.Int, empId)
    .query('SELECT emp_id, emp_code, biometric_id FROM emp_master WHERE emp_id = @empId');
  return emp.recordset[0] || null;
}

/**
 * HR manual punch entry (walk-in register / correction).
 *   entry: { empId, punchTime, punchType, remarks, date } from the body; user: the signed-in user
 * Returns the new raw punch id.
 */
export async function recordManualPunch({ empId, punchTime, punchType, remarks, date }, user) {
  const pool = await getPool();

  if (!empId) throw new AttendanceError(400, 'empId is required');
  if (!punchTime) throw new AttendanceError(400, 'punchTime is required');
  if (!PUNCH_TYPES.includes((punchType || '').toUpperCase())) {
    throw new AttendanceError(400, 'punchType must be IN or OUT');
  }

  const emp = await findEmployeeById(pool, empId);
  if (!emp) throw new AttendanceError(404, 'Employee not found');

  const attDate = date || localYMD(new Date(punchTime));
  const by = user.username || user.userId || 'HR';

  // a manual punch says so (and who entered it) in raw_data
  const insertResult = await pool.request()
    .input('empCode', sql.VarChar(20), emp.emp_code)
    .input('biometricId', sql.VarChar(20), emp.biometric_id || null)
    .input('punchTime', sql.DateTime, new Date(punchTime))
    .input('punchType', sql.VarChar(10), punchType.toUpperCase())
    .input('rawData', sql.NVarChar(500), `MANUAL by ${by}${remarks ? ': ' + remarks : ''}`.slice(0, RAW_DATA_MAX_LENGTH))
    .query(`
        INSERT INTO att_raw_punches (emp_code, biometric_id, device_id, punch_time, punch_type, raw_data, is_processed, created_at)
        OUTPUT INSERTED.punch_id
        VALUES (@empCode, @biometricId, NULL, @punchTime, @punchType, @rawData, 0, GETDATE())
      `);

  await processDailyRecord(pool, empId, attDate, { manual: true, updatedBy: user.userId });

  return insertResult.recordset[0].punch_id;
}

/**
 * The device must send the key set in DEVICE_API_KEY (.env) in the x-device-api-key header; a deviceId must be an
 * active device code of the Devices master (mst_devices). Returns the mst_devices row id (null without a deviceId).
 */
async function checkDevice(pool, deviceKey, deviceId) {
  const expectedKey = process.env.DEVICE_API_KEY;
  if (!expectedKey) {
    throw new AttendanceError(503, 'Device punches are off: DEVICE_API_KEY is not set on the server');
  }
  if (deviceKey !== expectedKey) {
    throw new AttendanceError(403, 'Invalid device credentials');
  }
  let deviceRowId = null;
  if (deviceId) {
    const device = await pool.request().input('deviceCode', sql.VarChar(20), String(deviceId))
      .query('SELECT device_id FROM mst_devices WHERE device_code = @deviceCode AND is_active = 1');
    if (!device.recordset.length) throw new AttendanceError(403, 'Unknown or inactive device');
    deviceRowId = device.recordset[0].device_id;
  }
  return deviceRowId;
}

/** An active employee by the code the device sends: the employee code or the biometric id. */
async function findActiveEmployeeByDeviceCode(pool, empCode) {
  const empResult = await pool.request()
    .input('empCode', sql.VarChar(20), String(empCode))
    .query(`SELECT emp_id, emp_code, biometric_id FROM emp_master
              WHERE (emp_code = @empCode OR biometric_id = @empCode) AND emp_status = 'A'`);
  return empResult.recordset[0] || null;
}

/**
 * Biometric device sync: saves the punch event and processes the day's att_daily row.
 *   deviceKey: the x-device-api-key header; punch: { deviceId, empCode, punchTime, punchType? } from the body
 * Returns { attDate, currentStatus }.
 */
export async function recordDevicePunch(deviceKey, { deviceId, empCode, punchTime, punchType }) {
  const pool = await getPool();
  const deviceRowId = await checkDevice(pool, deviceKey, deviceId);

  if (!empCode) throw new AttendanceError(400, 'empCode is required');
  if (!punchTime) throw new AttendanceError(400, 'punchTime is required');

  const punchDate = new Date(punchTime);
  if (isNaN(punchDate.getTime())) throw new AttendanceError(400, 'Invalid punchTime format');

  const emp = await findActiveEmployeeByDeviceCode(pool, empCode);
  if (!emp) throw new AttendanceError(404, `Employee not found: ${empCode}`);
  const attDate = localYMD(punchDate);

  await pool.request()
    .input('empCode', sql.VarChar(20), emp.emp_code)
    .input('biometricId', sql.VarChar(20), emp.biometric_id || null)
    .input('deviceId', sql.Int, deviceRowId)
    .input('punchTime', sql.DateTime, punchDate)
    .input('punchType', sql.VarChar(10), punchType ? String(punchType).toUpperCase() : null)
    .query(`
        INSERT INTO att_raw_punches (emp_code, biometric_id, device_id, punch_time, punch_type, raw_data, is_processed, created_at)
        VALUES (@empCode, @biometricId, @deviceId, @punchTime, @punchType, 'BIOMETRIC', 0, GETDATE())
      `);

  const dailyRecord = await processDailyRecord(pool, emp.emp_id, attDate);
  return { attDate, currentStatus: dailyRecord.status };
}
