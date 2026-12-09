// The att_daily row of an employee and a date: computed from the raw punches (or from given IN / OUT times) against
// the employee's shift and saved with a MERGE. Used by the punch entries and by an approved regularization.
import { sql } from '../../config/db.js';
import { logger } from '../../utils/index.js';
import { deriveStatus, localTimeOf, minutesOfDay, timeText } from './attendance.helpers.js';

const MINUTES_PER_DAY = 24 * 60;
const HALF_DAY_MINUTES = 12 * 60;
const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_SHIFT_HOURS = 8;

async function loadEmployeeShift(pool, empId) {
  const shiftResult = await pool.request()
    .input('empId', sql.Int, empId)
    .query(`
      SELECT e.shift_id, s.in_time, s.out_time, s.shift_hours
      FROM emp_master  e
      LEFT JOIN mst_shifts s ON s.shift_id = e.shift_id
      WHERE e.emp_id = @empId
    `);
  return shiftResult.recordset[0] || {};
}

/** Worked / late / OT / early-exit minutes of a day from its IN and OUT time ('HH:MM:SS' or null) and the shift. */
function dayMinutes(shift, inTime, outTime) {
  const shiftIn = timeText(shift.in_time);
  const shiftOut = timeText(shift.out_time);
  const shiftMins = Math.round((Number(shift.shift_hours) || DEFAULT_SHIFT_HOURS) * 60);

  let workedMins = 0;
  let lateMins = 0;
  let otMins = 0;
  let earlyMins = 0;
  if (inTime && outTime) {
    workedMins = minutesOfDay(outTime) - minutesOfDay(inTime);
    if (workedMins < 0) workedMins += MINUTES_PER_DAY; // night shift: OUT after midnight
    otMins = Math.max(0, workedMins - shiftMins);
    if (shiftOut) {
      const early = minutesOfDay(shiftOut) - minutesOfDay(outTime);
      earlyMins = early > 0 && early < HALF_DAY_MINUTES ? early : 0;
    }
  }
  if (inTime && shiftIn) {
    const late = minutesOfDay(inTime) - minutesOfDay(shiftIn);
    lateMins = late > 0 && late < HALF_DAY_MINUTES ? late : 0;
  }
  return { workedMins, lateMins, otMins, earlyMins };
}

/**
 * Saves one att_daily row from an IN and an OUT time ('HH:MM:SS' or null): worked / late / OT / early-exit minutes
 * against the employee's shift, and the status.
 *   opts: { regularized, manual, updatedBy }
 */
export async function saveDailyRecord(pool, empId, attDate, inTime, outTime, opts = {}) {
  const shift = await loadEmployeeShift(pool, empId);
  const { workedMins, lateMins, otMins, earlyMins } = dayMinutes(shift, inTime, outTime);
  const status = deriveStatus(workedMins, lateMins, !!inTime, !!outTime);

  await pool.request()
    .input('empId', sql.Int, empId)
    .input('attDate', sql.Date, attDate)
    .input('shiftId', sql.Int, shift.shift_id || null)
    .input('inTime', sql.VarChar(8), inTime)
    .input('outTime', sql.VarChar(8), outTime)
    .input('workedMins', sql.Int, workedMins)
    .input('lateMins', sql.Int, lateMins)
    .input('otMins', sql.Int, otMins)
    .input('earlyMins', sql.Int, earlyMins)
    .input('status', sql.VarChar(15), status)
    .input('regularized', sql.Bit, opts.regularized ? 1 : 0)
    .input('manual', sql.Bit, opts.manual ? 1 : 0)
    .input('updatedBy', sql.Int, opts.updatedBy || null)
    .query(`
      MERGE att_daily AS target
      USING (SELECT @empId AS emp_id, @attDate AS att_date) AS src
        ON target.emp_id = src.emp_id AND target.att_date = src.att_date
      WHEN MATCHED THEN
        UPDATE SET
          shift_id        = COALESCE(@shiftId, target.shift_id),
          punch_in        = CAST(@inTime  AS TIME),
          punch_out       = CAST(@outTime AS TIME),
          worked_mins     = @workedMins,
          late_mins       = @lateMins,
          ot_mins         = @otMins,
          early_exit_mins = @earlyMins,
          att_status      = @status,
          is_regularized  = CASE WHEN @regularized = 1 THEN 1 ELSE target.is_regularized END,
          is_manual       = CASE WHEN @manual = 1 THEN 1 ELSE target.is_manual END,
          updated_by      = @updatedBy,
          updated_at      = GETDATE()
      WHEN NOT MATCHED THEN
        INSERT (emp_id, att_date, shift_id, punch_in, punch_out, worked_mins, late_mins, ot_mins, early_exit_mins,
                att_status, is_regularized, is_manual, updated_by, updated_at)
        VALUES (@empId, @attDate, @shiftId, CAST(@inTime AS TIME), CAST(@outTime AS TIME), @workedMins, @lateMins, @otMins,
                @earlyMins, @status, @regularized, @manual, @updatedBy, GETDATE());
    `);

  logger.info(`att_daily saved | empId=${empId} date=${attDate} status=${status} worked=${workedMins}m late=${lateMins}m ot=${otMins}m`);
  return { status, workedMins, lateMins, otMins, inTime, outTime };
}

/** The raw punches of an employee on a local day, matched by employee code or biometric id, oldest first. */
async function loadDayPunches(pool, empId, attDate) {
  const punchesResult = await pool.request()
    .input('empId', sql.Int, empId)
    .input('dayStart', sql.DateTime, new Date(`${attDate}T00:00:00`))
    .input('dayEnd', sql.DateTime, new Date(new Date(`${attDate}T00:00:00`).getTime() + DAY_MS))
    .query(`
      SELECT p.punch_id, p.punch_time
      FROM att_raw_punches p
      INNER JOIN emp_master e ON e.emp_code = p.emp_code OR (e.biometric_id IS NOT NULL AND e.biometric_id = p.biometric_id)
      WHERE e.emp_id = @empId
        AND p.punch_time >= @dayStart AND p.punch_time < @dayEnd   -- the local day (punches are saved as instants)
      ORDER BY p.punch_time ASC
    `);
  return punchesResult.recordset;
}

async function markPunchesProcessed(pool, punches) {
  await pool.request().query(`
      UPDATE att_raw_punches SET is_processed = 1, processed_at = GETDATE()
      WHERE punch_id IN (${punches.map((punch) => Number(punch.punch_id)).join(',')})`);
}

/**
 * Core attendance processing: the raw punches of an employee on a date give the IN (first punch) and OUT (last punch)
 * time; att_daily is saved from them and the punches are marked done.
 *   opts: as for saveDailyRecord
 */
export async function processDailyRecord(pool, empId, attDate, opts = {}) {
  const punches = await loadDayPunches(pool, empId, attDate);

  // first punch of the day = IN, last punch = OUT (only one punch: IN, the day stays MISSING until the OUT)
  // (punch_time is an instant: its local clock is the time that was punched)
  const clock = (value) => localTimeOf(new Date(value));
  const inTime = punches.length ? clock(punches[0].punch_time) : null;
  const outTime = punches.length > 1 ? clock(punches[punches.length - 1].punch_time) : null;

  const saved = await saveDailyRecord(pool, empId, attDate, inTime, outTime, opts);

  if (punches.length) await markPunchesProcessed(pool, punches);
  return saved;
}
