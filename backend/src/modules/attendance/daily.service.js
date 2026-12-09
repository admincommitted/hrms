// Day views of attendance: today's header cards, the HR list of one date, the att_daily rows of one employee's month.
import { sql, getPool } from '../../config/db.js';
import { helpers } from '../../utils/index.js';
import { AttendanceError, getMonthBounds, parseMonthYear, shortTime } from './attendance.helpers.js';

const { localYMD } = helpers;

const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 200;

/** Today's real-time attendance counts. */
export async function getTodayDashboard() {
  const pool = await getPool();
  const today = localYMD();

  const result = await pool.request()
    .input('today', sql.Date, today)
    .query(`
        -- Total active employees
        SELECT
          (SELECT COUNT(*) FROM emp_master WHERE emp_status = 'A')                            AS total_employees,

          -- Present today (status = P or LT)
          (SELECT COUNT(*) FROM att_daily
           WHERE att_date = @today AND att_status IN ('P','LT'))                               AS present,

          -- Absent (status = A)
          (SELECT COUNT(*) FROM att_daily
           WHERE att_date = @today AND att_status = 'A')                                       AS absent,

          -- Late comers
          (SELECT COUNT(*) FROM att_daily
           WHERE att_date = @today AND att_status = 'LT')                                      AS late_comers,

          -- Currently inside (punched IN, no OUT yet)
          (SELECT COUNT(*) FROM att_daily
           WHERE att_date = @today AND punch_in IS NOT NULL AND punch_out IS NULL)           AS currently_in,

          -- Missing punch
          (SELECT COUNT(*) FROM att_daily
           WHERE att_date = @today AND att_status = 'MISSING')                                 AS missing_punch,

          -- On leave
          (SELECT COUNT(*) FROM att_daily
           WHERE att_date = @today AND att_status = 'LEAVE')                                   AS on_leave,

          -- Not yet marked (active emp with no att_daily row today)
          (
            SELECT COUNT(*) FROM emp_master e
            WHERE e.emp_status = 'A'
              AND NOT EXISTS (
                SELECT 1 FROM att_daily ad
                WHERE ad.emp_id = e.emp_id AND ad.att_date = @today
              )
          )                                                                                 AS not_marked
      `);

  return { date: today, counts: result.recordset[0] };
}

/**
 * HR view: one page of the att_daily rows of a date (optional department / status filter), punches as 'HH:MM'.
 *   filters: { date, deptId, status, page, limit } as the query gives them
 */
export async function getDailyAttendance(filters) {
  const pool = await getPool();
  const date = filters.date || localYMD();
  const deptId = parseInt(filters.deptId, 10) || null;
  const status = filters.status || null;
  const page = Math.max(1, parseInt(filters.page, 10) || 1);
  const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(filters.limit, 10) || DEFAULT_PAGE_SIZE));
  const offset = (page - 1) * limit;

  // one request for both queries (same parameters)
  const request = pool.request()
    .input('attDate', sql.Date, date)
    .input('deptId', sql.Int, deptId)
    .input('status', sql.NVarChar(20), status)
    .input('offset', sql.Int, offset)
    .input('limit', sql.Int, limit);

  const countResult = await request.query(`
      SELECT COUNT(*) AS total
      FROM att_daily         ad
      INNER JOIN emp_master  e  ON e.emp_id      = ad.emp_id
      LEFT JOIN mst_departments d  ON d.dept_id      = e.dept_id
      WHERE ad.att_date = @attDate
        AND (@deptId IS NULL OR e.dept_id = @deptId)
        AND (@status  IS NULL OR ad.att_status = @status)
    `);

  const total = countResult.recordset[0].total;

  const dataResult = await request.query(`
        SELECT
          ad.att_id as id,
          ad.att_date,
          ad.att_status as status,
          ad.punch_in,
          ad.punch_out,
          ad.worked_mins,
          ad.ot_mins,
          ad.late_mins,
          ad.is_regularized,
          e.emp_id,
          e.emp_code,
          e.full_name,
          d.dept_id,
          d.dept_name,
          s.shift_name,
          s.in_time  AS shift_start,
          s.out_time    AS shift_end
        FROM att_daily         ad
        INNER JOIN emp_master  e ON e.emp_id = ad.emp_id
        LEFT JOIN mst_departments d ON d.dept_id = e.dept_id
        LEFT JOIN mst_shifts s ON s.shift_id = e.shift_id
        WHERE ad.att_date = @attDate
          AND (@deptId IS NULL OR e.dept_id = @deptId)
          AND (@status IS NULL OR ad.att_status = @status)
        ORDER BY e.full_name
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

  const rows = dataResult.recordset.map((row) => ({
    ...row,
    punch_in: shortTime(row.punch_in),
    punch_out: shortTime(row.punch_out),
  }));

  return { rows, pagination: { total, page, limit } };
}

/** The att_daily rows of one employee in a month. */
export async function getEmployeeDailyAttendance(empIdText, period) {
  const pool = await getPool();
  const empId = parseInt(empIdText, 10);
  if (!empId) throw new AttendanceError(400, 'Invalid empId');

  const { month, year } = parseMonthYear(period);
  const { firstDay, lastDay } = getMonthBounds(year, month);

  const result = await pool.request()
    .input('empId', sql.Int, empId)
    .input('fromDate', sql.Date, firstDay)
    .input('toDate', sql.Date, lastDay)
    .query(`
        SELECT
          ad.att_id     AS id,
          ad.att_date,
          ad.att_status AS status,
          ad.punch_in,
          ad.punch_out,
          ad.worked_mins,
          ad.ot_mins,
          ad.late_mins,
          ad.is_regularized,
          ad.remarks,
          e.emp_code,
          e.full_name,
          s.shift_name,
          s.in_time    AS shift_start,
          s.out_time   AS shift_end
        FROM att_daily         ad
        INNER JOIN emp_master  e  ON e.emp_id   = ad.emp_id
        LEFT  JOIN mst_shifts  s  ON s.shift_id = e.shift_id
        WHERE ad.emp_id   = @empId
          AND ad.att_date BETWEEN @fromDate AND @toDate
        ORDER BY ad.att_date
      `);

  return { empId, month, year, rows: result.recordset };
}
