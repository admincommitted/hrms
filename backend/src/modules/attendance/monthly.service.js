// Month views of attendance: one employee's calendar grid, the all-employee matrix, the per-employee summary counts.
import { sql, getPool } from '../../config/db.js';
import { AttendanceError, STATUS, getMonthBounds, parseMonthYear, shortTime } from './attendance.helpers.js';

const SUNDAY = 0;
const SATURDAY = 6;

async function loadMonthRows(pool, empId, firstDay, lastDay) {
  const attResult = await pool.request()
    .input('empId', sql.Int, empId)
    .input('fromDate', sql.Date, firstDay)
    .input('toDate', sql.Date, lastDay)
    .query(`
        SELECT
          ad.att_date,
          ad.att_status AS status,
          ad.punch_in,
          ad.punch_out,
          ad.worked_mins,
          ad.ot_mins,
          ad.late_mins,
          ad.is_regularized,
          ad.remarks
        FROM att_daily ad
        WHERE ad.emp_id   = @empId
          AND ad.att_date BETWEEN @fromDate AND @toDate
        ORDER BY ad.att_date
      `);
  return attResult.recordset;
}

async function loadMonthHolidays(pool, firstDay, lastDay) {
  const holResult = await pool.request()
    .input('fromDate', sql.Date, firstDay)
    .input('toDate', sql.Date, lastDay)
    .query(`
        SELECT holiday_date, holiday_name
        FROM mst_holidays
        WHERE holiday_date BETWEEN @fromDate AND @toDate AND is_active = 1
      `);
  return holResult.recordset;
}

const emptySummary = () => ({
  present: 0, absent: 0, late: 0, missing: 0, leave: 0, holiday: 0, weekend: 0, total_worked_mins: 0, total_ot_mins: 0,
});

function countRecordedDay(summary, att) {
  if (att.status === STATUS.PRESENT) summary.present++;
  if (att.status === STATUS.ABSENT) summary.absent++;
  if (att.status === STATUS.LATE) summary.late++;
  if (att.status === STATUS.MISSING) summary.missing++;
  if (att.status === STATUS.LEAVE || att.status === 'L') summary.leave++; // att_daily keeps L for a leave day
  summary.total_worked_mins += att.worked_mins || 0;
  summary.total_ot_mins += att.ot_mins || 0;
}

function countSyntheticDay(summary, status) {
  if (status === STATUS.ABSENT) summary.absent++;
  if (status === STATUS.HOLIDAY) summary.holiday++;
  if (status === STATUS.WEEKEND) summary.weekend++;
}

/** A day without an att_daily row: holiday, weekend or absent. */
function syntheticDay(dateStr, dayOfWk, isHoliday, holidayName) {
  const isWeekend = dayOfWk === SUNDAY || dayOfWk === SATURDAY;
  const status = isHoliday ? STATUS.HOLIDAY : isWeekend ? STATUS.WEEKEND : STATUS.ABSENT;
  return {
    date: dateStr,
    status,
    punch_in: null,
    punch_out: null,
    worked_mins: 0,
    ot_mins: 0,
    late_mins: 0,
    is_regularized: false,
    remarks: null,
    day_of_week: dayOfWk,
    is_holiday: isHoliday,
    holiday_name: holidayName,
  };
}

/** Full month calendar grid of one employee – missing dates are filled with ABSENT / HOLIDAY / WO. */
export async function getMonthlyAttendance(empIdText, period) {
  const pool = await getPool();
  const empId = parseInt(empIdText, 10);
  if (!empId) throw new AttendanceError(400, 'Invalid empId');

  const { month, year } = parseMonthYear(period);
  const { firstDay, lastDay } = getMonthBounds(year, month);

  const attRows = await loadMonthRows(pool, empId, firstDay, lastDay);
  const holidays = await loadMonthHolidays(pool, firstDay, lastDay);

  const attMap = {};
  const holidayMap = {};
  attRows.forEach((r) => { attMap[r.att_date.toISOString().slice(0, 10)] = r; });
  holidays.forEach((r) => { holidayMap[r.holiday_date.toISOString().slice(0, 10)] = r.holiday_name; });

  const grid = [];
  const daysInMonth = new Date(year, month, 0).getDate();
  const summary = emptySummary();

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayOfWk = new Date(dateStr).getDay(); // 0=Sun, 6=Sat
    const isHoliday = !!holidayMap[dateStr];
    const att = attMap[dateStr];

    if (att) {
      grid.push({ date: dateStr, ...att, day_of_week: dayOfWk, is_holiday: isHoliday, holiday_name: holidayMap[dateStr] || null });
      countRecordedDay(summary, att);
    } else {
      const day = syntheticDay(dateStr, dayOfWk, isHoliday, holidayMap[dateStr] || null);
      grid.push(day);
      countSyntheticDay(summary, day.status);
    }
  }

  return { empId, month, year, summary, grid };
}

/** Month matrix of all employees: { [emp_code | emp_id]: { [day]: { status, punch_in, punch_out, ... } } }. */
export async function getMonthlyMatrix(period) {
  const pool = await getPool();
  const { month, year } = parseMonthYear(period);
  const { firstDay, lastDay } = getMonthBounds(year, month);

  const result = await pool.request()
    .input('fromDate', sql.Date, firstDay)
    .input('toDate', sql.Date, lastDay)
    .query(`
        SELECT 
          e.emp_code,
          e.emp_id,
          DAY(ad.att_date) as day,
          ad.att_status as status,
          ad.punch_in,
          ad.punch_out,
          ad.worked_mins,
          ad.late_mins,
          ad.ot_mins
        FROM att_daily ad
        INNER JOIN emp_master e ON e.emp_id = ad.emp_id
        WHERE ad.att_date BETWEEN @fromDate AND @toDate
      `);

  const matrix = {};
  result.recordset.forEach((row) => {
    // emp_code is the key the screens use (e.g. EMP-001); the numeric id is indexed too
    const key = row.emp_code;
    if (!matrix[key]) matrix[key] = {};

    matrix[key][row.day] = {
      status: row.status,
      punch_in: shortTime(row.punch_in),
      punch_out: shortTime(row.punch_out),
      worked_mins: row.worked_mins,
      late_mins: row.late_mins,
      ot_mins: row.ot_mins,
    };

    const idKey = String(row.emp_id);
    if (!matrix[idKey]) matrix[idKey] = {};
    matrix[idKey][row.day] = matrix[key][row.day];
  });

  return matrix;
}

/**
 * P / A / LT / MISSING / leave counts and minute totals per employee (grouped by department) for a month.
 *   filters: { month, year, deptId, empId } as the query gives them
 */
export async function getSummary(filters) {
  const pool = await getPool();
  const { month, year } = parseMonthYear(filters);
  const { firstDay, lastDay } = getMonthBounds(year, month);
  const deptId = parseInt(filters.deptId, 10) || null;
  const empId = parseInt(filters.empId, 10) || null;

  const result = await pool.request()
    .input('fromDate', sql.Date, firstDay)
    .input('toDate', sql.Date, lastDay)
    .input('deptId', sql.Int, deptId)
    .input('empId', sql.Int, empId)
    .query(`
        SELECT
          d.dept_id,
          d.dept_name,
          e.emp_id,
          e.emp_code,
          e.full_name,
          COUNT(*)                                                      AS total_days,
          SUM(CASE WHEN ad.att_status = 'P'       THEN 1 ELSE 0 END)    AS present,
          SUM(CASE WHEN ad.att_status = 'A'       THEN 1 ELSE 0 END)    AS absent,
          SUM(CASE WHEN ad.att_status = 'LT'      THEN 1 ELSE 0 END)    AS late,
          SUM(CASE WHEN ad.att_status = 'MISSING' THEN 1 ELSE 0 END)    AS missing,
          SUM(CASE WHEN ad.att_status IN ('L', 'LEAVE') THEN 1 ELSE 0 END) AS on_leave,
          SUM(ISNULL(ad.worked_mins, 0))                                AS total_worked_mins,
          SUM(ISNULL(ad.ot_mins, 0))                                    AS total_ot_mins,
          SUM(ISNULL(ad.late_mins, 0))                                  AS total_late_mins
        FROM att_daily            ad
        INNER JOIN emp_master     e ON e.emp_id  = ad.emp_id
        LEFT  JOIN mst_departments d ON d.dept_id = e.dept_id
        WHERE ad.att_date BETWEEN @fromDate AND @toDate
          AND (@deptId IS NULL OR e.dept_id = @deptId)
          AND (@empId  IS NULL OR e.emp_id  = @empId)
        GROUP BY d.dept_id, d.dept_name, e.emp_id, e.emp_code, e.full_name
        ORDER BY d.dept_name, e.full_name
      `);

  return { month, year, rows: result.recordset };
}
