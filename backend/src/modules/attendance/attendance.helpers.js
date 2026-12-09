// Shared pieces of the attendance services: status codes, month bounds, time-of-day text, in-app notifications.
import { sql } from '../../config/db.js';
import { helpers, logger } from '../../utils/index.js';

const { localYMD } = helpers;

/** Attendance status codes used across the system */
export const STATUS = Object.freeze({
  PRESENT: 'P',
  ABSENT: 'A',
  LATE: 'LT',
  MISSING: 'MISSING', // punched IN but no OUT (or vice-versa)
  LEAVE: 'LEAVE',
  HOLIDAY: 'HOLIDAY',
  WEEKEND: 'WO',
});

/** Grace period in minutes before a punch is considered late */
const LATE_GRACE_MINUTES = 15;

/** Minimum worked minutes to count as PRESENT (not half-day) */
const MIN_PRESENT_MINUTES = 240; // 4 hours

/** A failure the controller answers with its status and message (400, 403, 404, 409, 503). */
export class AttendanceError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Month / year from the query, defaulting to the current month. */
export function parseMonthYear({ month: monthText, year: yearText }) {
  const now = new Date();
  const month = parseInt(monthText, 10) || now.getMonth() + 1;
  const year = parseInt(yearText, 10) || now.getFullYear();
  return { month, year };
}

/** First and last date of a month (1-based) as YYYY-MM-DD. */
export function getMonthBounds(year, month) {
  const firstDay = localYMD(new Date(year, month - 1, 1));
  const lastDay = localYMD(new Date(year, month, 0));
  return { firstDay, lastDay };
}

/** Attendance status from worked minutes, late minutes and which punches the day has. */
export function deriveStatus(workedMins, lateMins, hasIn, hasOut) {
  if (!hasIn && !hasOut) return STATUS.ABSENT;
  if (hasIn && !hasOut) return STATUS.MISSING; // punched in, forgot to punch out
  if (!hasIn && hasOut) return STATUS.MISSING; // rare – punched out without in record
  if (lateMins > LATE_GRACE_MINUTES) return STATUS.LATE;
  if (workedMins >= MIN_PRESENT_MINUTES) return STATUS.PRESENT;
  return STATUS.PRESENT; // short day – can be extended with half-day logic
}

/** Sends a simple in-app notification (a failure never breaks the main flow). */
export async function sendNotification(pool, { toEmpId, type, message, refId }) {
  if (!toEmpId) return;
  try {
    await pool.request()
      .input('toEmpId', sql.Int, toEmpId)
      .input('title', sql.NVarChar(200), String(type || 'Attendance').replace(/_/g, ' '))
      .input('message', sql.NVarChar(500), String(message || '').slice(0, 500))
      .input('type', sql.NVarChar(20), String(type || 'INFO').slice(0, 20)) // notif_type holds 20 characters
      .input('refId', sql.Int, refId || null)
      .query(`
        INSERT INTO sys_notifications (emp_id, title, message, notif_type, ref_module, ref_id, is_read, created_at)
        VALUES (@toEmpId, @title, @message, @type, 'ATTENDANCE', @refId, 0, GETDATE())
      `);
  } catch (err) {
    logger.warn('Notification insert failed:', err.message);
  }
}

export const localTimeOf = (date) => [date.getHours(), date.getMinutes(), date.getSeconds()]
  .map((n) => String(n).padStart(2, '0'))
  .join(':');

export const minutesOfDay = (hms) => {
  const [h, m] = hms.split(':').map(Number);
  return h * 60 + m;
};

/**
 * A time of day as 'HH:MM:SS' (att_daily / att_regularization keep TIME columns).
 * Accepts '09:30', '09:30:15', a TIME value read from SQL (a 1970-01-01 date in UTC) or a full date-time.
 */
export function timeText(value) {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) {
    if (isNaN(value.getTime())) return null;
    return value.getUTCFullYear() === 1970 ? value.toISOString().slice(11, 19) : localTimeOf(value);
  }
  const text = String(value).trim();
  const plain = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(text);
  if (plain) return `${plain[1].padStart(2, '0')}:${plain[2]}:${plain[3] || '00'}`;
  const date = new Date(text);
  return isNaN(date.getTime()) ? null : localTimeOf(date);
}

/** A TIME value read from SQL as 'HH:MM' for the screens. */
export const shortTime = (value) => (value ? value.toISOString().substr(11, 5) : null);

/** HR users (with an employee record) who get the attendance requests. */
export async function hrEmployeeIds(pool) {
  const r = await pool.request().query(`
    SELECT DISTINCT emp_id FROM sys_users
    WHERE is_active = 1 AND emp_id IS NOT NULL AND UPPER(role) IN ('HR', 'SUPERADMIN', 'ADMIN')`);
  return r.recordset.map((row) => row.emp_id);
}
