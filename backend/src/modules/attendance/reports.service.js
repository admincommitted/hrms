// The detailed attendance report: att_daily rows of a date range (department / employee / status filters), as JSON
// rows or as a CSV text.
import { sql, getPool } from '../../config/db.js';
import { AttendanceError } from './attendance.helpers.js';

const DAY_MS = 86400000;
// the range is limited to about 3 months to protect performance
const MAX_REPORT_DAYS = 92;

const CSV_HEADERS = [
  'Date', 'Emp Code', 'Name', 'Department', 'Designation', 'Shift',
  'Shift Start', 'Shift End', 'In Time', 'Out Time',
  'Worked Mins', 'OT Mins', 'Late Mins', 'Status', 'Regularized', 'Remarks',
];

function checkReportRange(fromDate, toDate) {
  if (!fromDate) throw new AttendanceError(400, 'fromDate is required (YYYY-MM-DD)');
  if (!toDate) throw new AttendanceError(400, 'toDate is required (YYYY-MM-DD)');

  const from = new Date(fromDate);
  const to = new Date(toDate);
  if (isNaN(from.getTime()) || isNaN(to.getTime())) throw new AttendanceError(400, 'Invalid date format');
  if (from > to) throw new AttendanceError(400, 'fromDate must be before or equal to toDate');

  const diffDays = Math.round((to - from) / DAY_MS);
  if (diffDays > MAX_REPORT_DAYS) throw new AttendanceError(400, 'Report date range cannot exceed 92 days');
}

/**
 * The report rows.
 *   filters: { fromDate, toDate, deptId, empId, status } as the query gives them
 */
export async function getAttendanceReportRows({ fromDate, toDate, deptId, empId, status }) {
  const pool = await getPool();
  checkReportRange(fromDate, toDate);

  const result = await pool.request()
    .input('fromDate', sql.Date, fromDate)
    .input('toDate', sql.Date, toDate)
    .input('deptId', sql.Int, parseInt(deptId, 10) || null)
    .input('empId', sql.Int, parseInt(empId, 10) || null)
    .input('status', sql.NVarChar(20), status || null)
    .query(`
        SELECT
          ad.att_date,
          e.emp_code,
          e.full_name,
          d.dept_name,
          ds.desig_name AS designation,
          s.shift_name,
          s.in_time     AS shift_start,
          s.out_time    AS shift_end,
          ad.punch_in,
          ad.punch_out,
          ad.worked_mins,
          ad.ot_mins,
          ad.late_mins,
          ad.att_status AS status,
          ad.is_regularized,
          ad.remarks
        FROM att_daily             ad
        INNER JOIN emp_master      e  ON e.emp_id    = ad.emp_id
        LEFT  JOIN mst_departments d  ON d.dept_id   = e.dept_id
        LEFT  JOIN mst_designations ds ON ds.desig_id = e.desig_id
        LEFT  JOIN mst_shifts      s  ON s.shift_id  = e.shift_id
        WHERE ad.att_date BETWEEN @fromDate AND @toDate
          AND (@deptId IS NULL OR e.dept_id = @deptId)
          AND (@empId  IS NULL OR e.emp_id  = @empId)
          AND (@status IS NULL OR ad.att_status = @status)
        ORDER BY ad.att_date, d.dept_name, e.full_name
      `);

  return result.recordset;
}

const csvDateTime = (value) => (value ? new Date(value).toISOString().replace('T', ' ').slice(0, 19) : '');

function csvLine(r) {
  return [
    r.att_date ? r.att_date.toISOString().slice(0, 10) : '',
    r.emp_code || '',
    r.full_name || '',
    r.dept_name || '',
    r.designation || '',
    r.shift_name || '',
    r.shift_start || '',
    r.shift_end || '',
    csvDateTime(r.punch_in),
    csvDateTime(r.punch_out),
    r.worked_mins ?? '',
    r.ot_mins ?? '',
    r.late_mins ?? '',
    r.status || '',
    r.is_regularized ? 'Yes' : 'No',
    (r.remarks || '').replace(/,/g, ';'),
  ].map((v) => `"${v}"`).join(',');
}

/** The report rows as CSV text (CRLF lines, every value quoted). */
export function attendanceReportCsv(rows) {
  return [CSV_HEADERS.join(','), ...rows.map(csvLine)].join('\r\n');
}
