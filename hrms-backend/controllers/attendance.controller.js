/**
 * @file attendance.controller.js
 * @description HRMS Attendance Controller – handles all attendance business
 *              logic including daily/monthly views, biometric raw-punch
 *              processing, regularization workflow, summary stats, and reports.
 *
 * DB Tables used:
 *   att_raw_punches      – every punch event from biometric devices / manual entry
 *   att_daily            – one consolidated row per employee per date
 *   att_regularization   – employee regularization requests
 *   emp_master           – employee master
 *   dept_master          – department master
 *   shift_master         – shift timings (for late/OT calc)
 *   notifications        – in-app notifications
 */

'use strict';

const sql    = require('mssql');
const { localYMD } = require('../utils/helpers');
const db     = require('../config/db');          // returns poolPromise
const logger = require('../utils/logger');       // winston / custom logger

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Attendance status codes used across the system */
const STATUS = Object.freeze({
  PRESENT : 'P',
  ABSENT  : 'A',
  LATE    : 'LT',
  MISSING : 'MISSING',   // punched IN but no OUT (or vice-versa)
  LEAVE   : 'LEAVE',
  HOLIDAY : 'HOLIDAY',
  WEEKEND : 'WO',
});

/** Grace period in minutes before a punch is considered late */
const LATE_GRACE_MINUTES = 15;

/** Minimum worked minutes to count as PRESENT (not half-day) */
const MIN_PRESENT_MINUTES = 240;  // 4 hours

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Returns a SQL pool connection.
 * @returns {Promise<sql.ConnectionPool>}
 */
async function getPool() {
  return db.getPool();
}

/**
 * Parses query params for month/year with sane defaults.
 * @param {object} query - req.query
 * @returns {{ month: number, year: number }}
 */
function parseMonthYear(query) {
  const now   = new Date();
  const month = parseInt(query.month, 10) || now.getMonth() + 1;
  const year  = parseInt(query.year,  10) || now.getFullYear();
  return { month, year };
}

/**
 * Returns the first and last date of a given month as ISO strings.
 * @param {number} year
 * @param {number} month  1-based
 * @returns {{ firstDay: string, lastDay: string }}
 */
function getMonthBounds(year, month) {
  const firstDay = localYMD(new Date(year, month - 1, 1));
  const lastDay  = localYMD(new Date(year, month, 0));
  return { firstDay, lastDay };
}

/**
 * Calculates minutes between two Date objects.
 * @param {Date} start
 * @param {Date} end
 * @returns {number} minutes (non-negative)
 */
function minutesBetween(start, end) {
  return Math.max(0, Math.round((end - start) / 60000));
}

/**
 * Determines attendance status from worked minutes and late minutes.
 * @param {number} workedMins
 * @param {number} lateMins
 * @param {boolean} hasIn
 * @param {boolean} hasOut
 * @returns {string} STATUS code
 */
function deriveStatus(workedMins, lateMins, hasIn, hasOut) {
  if (!hasIn && !hasOut) return STATUS.ABSENT;
  if (hasIn  && !hasOut) return STATUS.MISSING;   // punched in, forgot to punch out
  if (!hasIn && hasOut)  return STATUS.MISSING;   // rare – punched out without in record
  if (lateMins > LATE_GRACE_MINUTES) return STATUS.LATE;
  if (workedMins >= MIN_PRESENT_MINUTES) return STATUS.PRESENT;
  return STATUS.PRESENT;  // short day – can be extended with half-day logic
}

/**
 * Sends a simple in-app notification (fire-and-forget).
 * @param {sql.ConnectionPool} pool
 * @param {object} opts
 */
async function sendNotification(pool, { toEmpId, fromEmpId, type, message, refId }) {
  try {
    await pool.request()
      .input('toEmpId',   sql.Int,          toEmpId)
      .input('fromEmpId', sql.Int,          fromEmpId || null)
      .input('type',      sql.NVarChar(50), type)
      .input('message',   sql.NVarChar(500),message)
      .input('refId',     sql.Int,          refId || null)
      .query(`
        INSERT INTO notifications (to_emp_id, from_emp_id, type, message, ref_id, is_read, created_at)
        VALUES (@toEmpId, @fromEmpId, @type, @message, @refId, 0, GETDATE())
      `);
  } catch (err) {
    // Notification failure should never crash the main flow
    logger.warn('Notification insert failed:', err.message);
  }
}

// ---------------------------------------------------------------------------
// ── DASHBOARD ───────────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * GET /attendance/today
 * Today's real-time attendance header cards.
 */
exports.getTodayDashboard = async (req, res) => {
  try {
    const pool   = await getPool();
    const today  = localYMD();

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

    return res.json({
      success : true,
      date    : today,
      data    : result.recordset[0],
    });
  } catch (err) {
    logger.error('getTodayDashboard error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ---------------------------------------------------------------------------
// ── DAILY ATTENDANCE ────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * GET /attendance/daily
 * HR view – paginated daily attendance list for a given date & optional dept.
 */
exports.getDailyAttendance = async (req, res) => {
  try {
    const pool   = await getPool();
    const date   = req.query.date   || localYMD();
    const deptId = parseInt(req.query.deptId, 10) || null;
    const status = req.query.status || null;
    const page   = Math.max(1, parseInt(req.query.page,  10) || 1);
    const limit  = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const offset = (page - 1) * limit;

    const request = pool.request()
      .input('attDate', sql.Date,    date)
      .input('deptId',  sql.Int,     deptId)
      .input('status',  sql.NVarChar(20), status)
      .input('offset',  sql.Int,     offset)
      .input('limit',   sql.Int,     limit);

    // Count query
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

    const mappedData = dataResult.recordset.map(row => {
        const pIn = row.punch_in ? row.punch_in.toISOString().substr(11,5) : null;
        const pOut = row.punch_out ? row.punch_out.toISOString().substr(11,5) : null;
        return {
            ...row,
            punch_in: pIn,
            punch_out: pOut
        };
    });

    res.json({
      success: true,
      data: mappedData,
      pagination: { total, page, limit }
    });
  } catch (err) {
    console.error('getDailyAttendance err:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


exports.getEmployeeDailyAttendance = async (req, res) => {
  try {
    const pool   = await getPool();
    const empId  = parseInt(req.params.empId, 10);
    if (!empId) return res.status(400).json({ success: false, message: 'Invalid empId' });

    const { month, year } = parseMonthYear(req.query);
    const { firstDay, lastDay } = getMonthBounds(year, month);

    const result = await pool.request()
      .input('empId',    sql.Int,  empId)
      .input('fromDate', sql.Date, firstDay)
      .input('toDate',   sql.Date, lastDay)
      .query(`
        SELECT
          ad.id,
          ad.att_date,
          ad.status,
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
          s.start_time AS shift_start,
          s.end_time   AS shift_end
        FROM att_daily         ad
        INNER JOIN emp_master  e  ON e.id = ad.emp_id
        LEFT  JOIN shift_master s ON s.id = e.shift_id
        WHERE ad.emp_id   = @empId
          AND ad.att_date BETWEEN @fromDate AND @toDate
        ORDER BY ad.att_date
      `);

    return res.json({
      success : true,
      empId,
      month,
      year,
      data    : result.recordset,
    });
  } catch (err) {
    logger.error('getEmployeeDailyAttendance error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ---------------------------------------------------------------------------
// ── MONTHLY GRID ────────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * GET /attendance/monthly/:empId
 * Full month calendar grid – fills in missing dates with ABSENT/HOLIDAY/WO.
 */
exports.getMonthlyAttendance = async (req, res) => {
  try {
    const pool  = await getPool();
    const empId = parseInt(req.params.empId, 10);
    if (!empId) return res.status(400).json({ success: false, message: 'Invalid empId' });

    const { month, year } = parseMonthYear(req.query);
    const { firstDay, lastDay } = getMonthBounds(year, month);

    // Fetch all att_daily rows for the month
    const attResult = await pool.request()
      .input('empId',    sql.Int,  empId)
      .input('fromDate', sql.Date, firstDay)
      .input('toDate',   sql.Date, lastDay)
      .query(`
        SELECT
          ad.att_date,
          ad.status,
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

    // Fetch holidays for the month
    const holResult = await pool.request()
      .input('fromDate', sql.Date, firstDay)
      .input('toDate',   sql.Date, lastDay)
      .query(`
        SELECT holiday_date, holiday_name
        FROM holidays
        WHERE holiday_date BETWEEN @fromDate AND @toDate
      `).catch(() => ({ recordset: [] })); // graceful if table missing

    // Build lookup maps
    const attMap     = {};
    const holidayMap = {};
    attResult.recordset.forEach(r => { attMap[r.att_date.toISOString().slice(0,10)] = r; });
    holResult.recordset.forEach(r => { holidayMap[r.holiday_date.toISOString().slice(0,10)] = r.holiday_name; });

    // Build full calendar grid
    const grid    = [];
    const daysInMonth = new Date(year, month, 0).getDate();

    // Aggregate counters
    const summary = { present: 0, absent: 0, late: 0, missing: 0, leave: 0, holiday: 0, weekend: 0, total_worked_mins: 0, total_ot_mins: 0 };

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr  = `${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const dayOfWk  = new Date(dateStr).getDay(); // 0=Sun, 6=Sat
      const isWeekend = (dayOfWk === 0 || dayOfWk === 6);
      const isHoliday = !!holidayMap[dateStr];
      const att       = attMap[dateStr];

      let dayEntry;
      if (att) {
        dayEntry = { date: dateStr, ...att, day_of_week: dayOfWk, is_holiday: isHoliday, holiday_name: holidayMap[dateStr] || null };
        // Aggregate
        if (att.status === STATUS.PRESENT)  summary.present++;
        if (att.status === STATUS.ABSENT)   summary.absent++;
        if (att.status === STATUS.LATE)     summary.late++;
        if (att.status === STATUS.MISSING)  summary.missing++;
        if (att.status === STATUS.LEAVE)    summary.leave++;
        summary.total_worked_mins += att.worked_mins || 0;
        summary.total_ot_mins     += att.ot_mins     || 0;
      } else {
        // No DB row – determine synthetic status
        let synthStatus = isHoliday ? STATUS.HOLIDAY : isWeekend ? STATUS.WEEKEND : STATUS.ABSENT;
        dayEntry = {
          date         : dateStr,
          status       : synthStatus,
          punch_in      : null,
          punch_out     : null,
          worked_mins  : 0,
          ot_mins      : 0,
          late_mins    : 0,
          is_regularized: false,
          remarks      : null,
          day_of_week  : dayOfWk,
          is_holiday   : isHoliday,
          holiday_name : holidayMap[dateStr] || null,
        };
        if (synthStatus === STATUS.ABSENT)  summary.absent++;
        if (synthStatus === STATUS.HOLIDAY) summary.holiday++;
        if (synthStatus === STATUS.WEEKEND) summary.weekend++;
      }
      grid.push(dayEntry);
    }

    return res.json({
      success : true,
      empId,
      month,
      year,
      summary,
      data    : grid,
    });
  } catch (err) {
    logger.error('getMonthlyAttendance error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * GET /attendance/monthly-matrix
 * Full month calendar matrix for all employees.
 */
exports.getMonthlyMatrix = async (req, res) => {
  try {
    const pool = await getPool();
    const { month, year } = parseMonthYear(req.query);
    const { firstDay, lastDay } = getMonthBounds(year, month);

    const result = await pool.request()
      .input('fromDate', sql.Date, firstDay)
      .input('toDate',   sql.Date, lastDay)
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
    result.recordset.forEach(row => {
      // Use emp_code since frontend might use it as emp.id (e.g. EMP-001)
      const key = row.emp_code; 
      if (!matrix[key]) matrix[key] = {};
      
      const pIn = row.punch_in ? row.punch_in.toISOString().substr(11,5) : null;
      const pOut = row.punch_out ? row.punch_out.toISOString().substr(11,5) : null;
      
      matrix[key][row.day] = {
        status: row.status,
        punch_in: pIn,
        punch_out: pOut,
        worked_mins: row.worked_mins,
        late_mins: row.late_mins,
        ot_mins: row.ot_mins
      };
      
      // Also index by integer id just in case
      const idKey = String(row.emp_id);
      if (!matrix[idKey]) matrix[idKey] = {};
      matrix[idKey][row.day] = matrix[key][row.day];
    });

    return res.json({
      success: true,
      data: matrix
    });

  } catch (err) {
    logger.error('getMonthlyMatrix error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ---------------------------------------------------------------------------
// ── SUMMARY STATS ───────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * GET /attendance/summary
 * P/A/LT/MISSING/LEAVE counts grouped by department for a given month.
 */
exports.getSummary = async (req, res) => {
  try {
    const pool  = await getPool();
    const { month, year } = parseMonthYear(req.query);
    const { firstDay, lastDay } = getMonthBounds(year, month);
    const deptId = parseInt(req.query.deptId, 10) || null;
    const empId  = parseInt(req.query.empId,  10) || null;

    const result = await pool.request()
      .input('fromDate', sql.Date, firstDay)
      .input('toDate',   sql.Date, lastDay)
      .input('deptId',   sql.Int,  deptId)
      .input('empId',    sql.Int,  empId)
      .query(`
        SELECT
          d.id                                                  AS dept_id,
          d.dept_name,
          e.id                                                  AS emp_id,
          e.emp_code,
          e.full_name,
          COUNT(*)                                              AS total_days,
          SUM(CASE WHEN ad.status = 'P'       THEN 1 ELSE 0 END) AS present,
          SUM(CASE WHEN ad.status = 'A'       THEN 1 ELSE 0 END) AS absent,
          SUM(CASE WHEN ad.status = 'LT'      THEN 1 ELSE 0 END) AS late,
          SUM(CASE WHEN ad.status = 'MISSING' THEN 1 ELSE 0 END) AS missing,
          SUM(CASE WHEN ad.status = 'LEAVE'   THEN 1 ELSE 0 END) AS on_leave,
          SUM(ISNULL(ad.worked_mins, 0))                        AS total_worked_mins,
          SUM(ISNULL(ad.ot_mins, 0))                            AS total_ot_mins,
          SUM(ISNULL(ad.late_mins, 0))                          AS total_late_mins
        FROM att_daily         ad
        INNER JOIN emp_master  e ON e.id = ad.emp_id
        INNER JOIN dept_master d ON d.id = e.dept_id
        WHERE ad.att_date BETWEEN @fromDate AND @toDate
          AND (@deptId IS NULL OR e.dept_id = @deptId)
          AND (@empId  IS NULL OR e.id      = @empId)
        GROUP BY d.id, d.dept_name, e.id, e.emp_code, e.full_name
        ORDER BY d.dept_name, e.full_name
      `);

    return res.json({
      success : true,
      month,
      year,
      data    : result.recordset,
    });
  } catch (err) {
    logger.error('getSummary error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ---------------------------------------------------------------------------
// ── PUNCH PROCESSING ────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * POST /attendance/punch
 * HR manual punch entry (walk-in register / correction).
 */
exports.manualPunch = async (req, res) => {
  try {
    const pool = await getPool();
    const { empId, punchTime, punchType, remarks, date } = req.body;
    const hrEmpId = req.user.empId;

    // --- Validation ---
    if (!empId)     return res.status(400).json({ success: false, message: 'empId is required' });
    if (!punchTime) return res.status(400).json({ success: false, message: 'punchTime is required' });
    if (!['IN','OUT'].includes((punchType || '').toUpperCase()))
      return res.status(400).json({ success: false, message: 'punchType must be IN or OUT' });

    const attDate = date || localYMD();
    const pType   = punchType.toUpperCase();

    // Insert raw punch (marked as manual)
    const insertResult = await pool.request()
      .input('empId',      sql.Int,          empId)
      .input('punchTime',  sql.DateTime,     new Date(punchTime))
      .input('punchType',  sql.NVarChar(5),  pType)
      .input('source',     sql.NVarChar(20), 'MANUAL')
      .input('createdBy',  sql.Int,          hrEmpId)
      .input('remarks',    sql.NVarChar(500),remarks || null)
      .query(`
        INSERT INTO att_raw_punches (emp_id, punch_time, punch_type, source, created_by, remarks, created_at)
        OUTPUT INSERTED.id
        VALUES (@empId, @punchTime, @punchType, @source, @createdBy, @remarks, GETDATE())
      `);

    const rawPunchId = insertResult.recordset[0].id;

    // Reprocess att_daily for this date
    await processDailyRecord(pool, empId, attDate);

    return res.status(201).json({
      success    : true,
      message    : 'Manual punch recorded and daily record updated',
      rawPunchId,
    });
  } catch (err) {
    logger.error('manualPunch error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * POST /attendance/raw-punch
 * Biometric device sync – insert punch event and auto-process att_daily.
 *
 * Expected payload from device:
 *   { deviceId, empCode, punchTime, punchType? }
 */
exports.processRawPunch = async (req, res) => {
  try {
    const pool = await getPool();
    const { deviceId, empCode, punchTime, punchType } = req.body;

    // --- Device API Key validation (basic header check) ---
    const apiKey = req.headers['x-device-api-key'];
    if (!apiKey) {
      return res.status(401).json({ success: false, message: 'Missing device API key' });
    }
    const keyCheck = await pool.request()
      .input('apiKey',   sql.NVarChar(200), apiKey)
      .input('deviceId', sql.NVarChar(100), deviceId || null)
      .query(`SELECT id FROM biometric_devices WHERE api_key = @apiKey AND (@deviceId IS NULL OR device_code = @deviceId) AND is_active = 1`);
    if (!keyCheck.recordset.length) {
      return res.status(403).json({ success: false, message: 'Invalid device credentials' });
    }

    // --- Payload validation ---
    if (!empCode)   return res.status(400).json({ success: false, message: 'empCode is required' });
    if (!punchTime) return res.status(400).json({ success: false, message: 'punchTime is required' });

    const punchDate = new Date(punchTime);
    if (isNaN(punchDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid punchTime format' });
    }

    // Resolve empCode → empId
    const empResult = await pool.request()
      .input('empCode', sql.NVarChar(50), empCode)
      .query(`SELECT id AS emp_id FROM emp_master WHERE emp_code = @empCode AND is_active = 1`);

    if (!empResult.recordset.length) {
      return res.status(404).json({ success: false, message: `Employee not found: ${empCode}` });
    }
    const empId   = empResult.recordset[0].emp_id;
    const attDate = localYMD(punchDate);

    // Insert raw punch (punchType will be resolved during processing)
    await pool.request()
      .input('empId',      sql.Int,          empId)
      .input('punchTime',  sql.DateTime,     punchDate)
      .input('punchType',  sql.NVarChar(5),  punchType || null)
      .input('deviceId',   sql.NVarChar(100),deviceId  || null)
      .input('source',     sql.NVarChar(20), 'BIOMETRIC')
      .query(`
        INSERT INTO att_raw_punches (emp_id, punch_time, punch_type, device_id, source, created_at)
        VALUES (@empId, @punchTime, @punchType, @deviceId, @source, GETDATE())
      `);

    // Process (or reprocess) the daily record for this date
    const dailyRecord = await processDailyRecord(pool, empId, attDate);

    return res.status(200).json({
      success      : true,
      message      : 'Punch received and processed',
      attDate,
      currentStatus: dailyRecord.status,
    });
  } catch (err) {
    logger.error('processRawPunch error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * Core attendance processing logic.
 * Reads all raw punches for an employee on a date, determines IN/OUT
 * from punch order (first = IN, last = OUT), calculates worked/OT/late
 * minutes, sets status, then upserts att_daily.
 *
 * @param {sql.ConnectionPool} pool
 * @param {number} empId
 * @param {string} attDate  YYYY-MM-DD
 * @returns {Promise<object>} the upserted att_daily record shape
 */
async function processDailyRecord(pool, empId, attDate) {
  // 1. Fetch all punches for employee on this date, sorted chronologically
  const punchesResult = await pool.request()
    .input('empId',   sql.Int,  empId)
    .input('attDate', sql.Date, attDate)
    .query(`
      SELECT punch_time, punch_type
      FROM att_raw_punches
      WHERE emp_id    = @empId
        AND CAST(punch_time AS DATE) = @attDate
      ORDER BY punch_time ASC
    `);

  const punches = punchesResult.recordset;

  // 2. Determine IN and OUT times from punch order
  //    Rule: first punch of day = IN, last punch = OUT (if more than 1 punch)
  let inTime  = null;
  let outTime = null;

  if (punches.length === 1) {
    // Only one punch – treat as IN (status will be MISSING until OUT arrives)
    inTime = punches[0].punch_time;
  } else if (punches.length > 1) {
    inTime  = punches[0].punch_time;                      // earliest = IN
    outTime = punches[punches.length - 1].punch_time;     // latest   = OUT
  }

  // 3. Fetch shift for this employee (to compute late/OT)
  const shiftResult = await pool.request()
    .input('empId', sql.Int, empId)
    .query(`
      SELECT s.in_time as start_time, s.out_time as end_time, s.shift_hours as total_mins
      FROM emp_master  e
      LEFT JOIN mst_shifts s ON s.shift_id = e.shift_id
      WHERE e.emp_id = @empId
    `);

  const shift = shiftResult.recordset[0] || {};

  // 4. Calculate minutes
  let workedMins = 0;
  let lateMins   = 0;
  let otMins     = 0;

  if (inTime && outTime) {
    workedMins = minutesBetween(new Date(inTime), new Date(outTime));

    // Late minutes – compare IN time to shift start
    if (shift.start_time) {
      const shiftStartToday = new Date(`${attDate}T${shift.start_time}`);
      lateMins = Math.max(0, minutesBetween(shiftStartToday, new Date(inTime)));
    }

    // OT minutes – worked beyond shift total
    const shiftTotal = shift.total_mins || 480; // default 8 hours
    otMins = Math.max(0, workedMins - shiftTotal);
  }

  // 5. Derive attendance status
  const status = deriveStatus(workedMins, lateMins, !!inTime, !!outTime);

  // 6. Upsert att_daily (MERGE pattern for idempotency)
  await pool.request()
    .input('empId',      sql.Int,          empId)
    .input('attDate',    sql.Date,         attDate)
    .input('inTime',     sql.DateTime,     inTime  || null)
    .input('outTime',    sql.DateTime,     outTime || null)
    .input('workedMins', sql.Int,          workedMins)
    .input('lateMins',   sql.Int,          lateMins)
    .input('otMins',     sql.Int,          otMins)
    .input('status',     sql.NVarChar(20), status)
    .query(`
      MERGE att_daily AS target
      USING (SELECT @empId AS emp_id, @attDate AS att_date) AS src
        ON target.emp_id = src.emp_id AND target.att_date = src.att_date
      WHEN MATCHED THEN
        UPDATE SET
          punch_in     = @inTime,
          punch_out    = @outTime,
          worked_mins = @workedMins,
          late_mins   = @lateMins,
          ot_mins     = @otMins,
          status      = @status,
          updated_at  = GETDATE()
      WHEN NOT MATCHED THEN
        INSERT (emp_id, att_date, punch_in, punch_out, worked_mins, late_mins, ot_mins, status, is_regularized, created_at, updated_at)
        VALUES (@empId, @attDate, @inTime, @outTime, @workedMins, @lateMins, @otMins, @status, 0, GETDATE(), GETDATE());
    `);

  logger.info(`att_daily upserted | empId=${empId} date=${attDate} status=${status} worked=${workedMins}m late=${lateMins}m ot=${otMins}m`);

  return { status, workedMins, lateMins, otMins, inTime, outTime };
}

// Export for reuse in other modules if needed
exports.processDailyRecord = processDailyRecord;

// ---------------------------------------------------------------------------
// ── REGULARIZATION ──────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * GET /attendance/regularization
 * HR list of all regularization requests.
 */
exports.getRegularizations = async (req, res) => {
  try {
    const pool    = await getPool();
    const status  = req.query.status || 'PENDING';
    const deptId  = parseInt(req.query.deptId, 10) || null;
    const empId   = parseInt(req.query.empId,  10) || null;
    const page    = Math.max(1, parseInt(req.query.page,  10) || 1);
    const limit   = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset  = (page - 1) * limit;

    const result = await pool.request()
      .input('status', sql.NVarChar(20), status)
      .input('deptId', sql.Int,          deptId)
      .input('empId',  sql.Int,          empId)
      .input('offset', sql.Int,          offset)
      .input('limit',  sql.Int,          limit)
      .query(`
        SELECT
          r.id,
          r.emp_id,
          e.emp_code,
          e.full_name,
          d.dept_name,
          r.reg_date,
          r.requested_in,
          r.requested_out,
          r.reason,
          r.status,
          r.action_by,
          hr.full_name  AS action_by_name,
          r.action_at,
          r.hr_remarks,
          r.created_at,
          -- Current att_daily row for reference
          ad.punch_in    AS current_in,
          ad.punch_out   AS current_out,
          ad.status     AS current_status
        FROM att_regularization r
        INNER JOIN emp_master   e   ON e.id   = r.emp_id
        INNER JOIN dept_master  d   ON d.id   = e.dept_id
        LEFT  JOIN emp_master   hr  ON hr.id  = r.action_by
        LEFT  JOIN att_daily    ad  ON ad.emp_id = r.emp_id AND ad.att_date = r.reg_date
        WHERE r.status  = @status
          AND (@deptId IS NULL OR e.dept_id = @deptId)
          AND (@empId  IS NULL OR r.emp_id  = @empId)
        ORDER BY r.created_at DESC
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    return res.json({ success: true, data: result.recordset, page, limit });
  } catch (err) {
    logger.error('getRegularizations error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * GET /attendance/regularization/my
 * Employee's own regularization requests.
 */
exports.getMyRegularizations = async (req, res) => {
  try {
    const pool  = await getPool();
    const empId = req.user.emp_id;
    const { month, year } = parseMonthYear(req.query);
    const { firstDay, lastDay } = getMonthBounds(year, month);

    const result = await pool.request()
      .input('empId',    sql.Int,  empId)
      .input('fromDate', sql.Date, firstDay)
      .input('toDate',   sql.Date, lastDay)
      .query(`
        SELECT
          r.id,
          r.reg_date,
          r.requested_in,
          r.requested_out,
          r.reason,
          r.status,
          r.hr_remarks,
          r.action_at,
          hr.full_name AS action_by_name,
          r.created_at
        FROM att_regularization r
        LEFT JOIN emp_master hr ON hr.id = r.action_by
        WHERE r.emp_id   = @empId
          AND r.reg_date BETWEEN @fromDate AND @toDate
        ORDER BY r.reg_date DESC
      `);

    return res.json({ success: true, data: result.recordset });
  } catch (err) {
    logger.error('getMyRegularizations error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * POST /attendance/regularization
 * Employee submits a regularization request.
 */
exports.submitRegularization = async (req, res) => {
  try {
    const pool  = await getPool();
    const empId = req.user.emp_id;
    const { date, requestedIn, requestedOut, reason } = req.body;

    // --- Validation ---
    if (!date)   return res.status(400).json({ success: false, message: 'date is required' });
    if (!reason) return res.status(400).json({ success: false, message: 'reason is required' });
    if (!requestedIn && !requestedOut)
      return res.status(400).json({ success: false, message: 'At least one of requestedIn or requestedOut is required' });

    // Prevent duplicate pending request for same date
    const dupCheck = await pool.request()
      .input('empId', sql.Int,  empId)
      .input('date',  sql.Date, date)
      .query(`
        SELECT id FROM att_regularization
        WHERE emp_id = @empId AND reg_date = @date AND status = 'PENDING'
      `);
    if (dupCheck.recordset.length) {
      return res.status(409).json({ success: false, message: 'A pending regularization request already exists for this date' });
    }

    // Insert request
    const insertResult = await pool.request()
      .input('empId',        sql.Int,          empId)
      .input('regDate',      sql.Date,         date)
      .input('requestedIn',  sql.DateTime,     requestedIn  ? new Date(requestedIn)  : null)
      .input('requestedOut', sql.DateTime,     requestedOut ? new Date(requestedOut) : null)
      .input('reason',       sql.NVarChar(500),reason)
      .query(`
        INSERT INTO att_regularization (emp_id, reg_date, requested_in, requested_out, reason, status, created_at)
        OUTPUT INSERTED.id
        VALUES (@empId, @regDate, @requestedIn, @requestedOut, @reason, 'PENDING', GETDATE())
      `);

    const regId = insertResult.recordset[0].id;

    // Notify HR – find HR employees in same dept
    const hrResult = await pool.request()
      .input('empId', sql.Int, empId)
      .query(`
        SELECT hr.id AS hr_emp_id FROM emp_master emp
        INNER JOIN emp_master hr ON hr.dept_id = emp.dept_id
        INNER JOIN roles r ON r.id = hr.role_id AND r.role_code IN ('HR','ADMIN')
        WHERE emp.id = @empId AND hr.is_active = 1
      `).catch(() => ({ recordset: [] }));

    const notifyMsg = `New regularization request (ID: ${regId}) submitted for ${date}`;
    for (const hr of hrResult.recordset) {
      await sendNotification(pool, {
        toEmpId  : hr.hr_emp_id,
        fromEmpId: empId,
        type     : 'REGULARIZATION_REQUEST',
        message  : notifyMsg,
        refId    : regId,
      });
    }

    return res.status(201).json({
      success : true,
      message : 'Regularization request submitted successfully',
      id      : regId,
    });
  } catch (err) {
    logger.error('submitRegularization error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * PUT /attendance/regularization/:id
 * HR approves or rejects a regularization request.
 * On approval – updates att_daily with the requested punch times and
 * re-derives status, worked/OT/late minutes.
 */
exports.approveRegularization = async (req, res) => {
  const transaction = new sql.Transaction(await getPool());
  try {
    await transaction.begin();
    const pool     = await getPool(); // for sendNotification (outside txn is fine)
    const regId    = parseInt(req.params.id, 10);
    const hrEmpId  = req.user.empId;
    const { action, remarks } = req.body;

    if (!regId) return res.status(400).json({ success: false, message: 'Invalid regularization ID' });
    if (!['APPROVE','REJECT'].includes((action || '').toUpperCase()))
      return res.status(400).json({ success: false, message: 'action must be APPROVE or REJECT' });

    const newStatus = action.toUpperCase() === 'APPROVE' ? 'APPROVED' : 'REJECTED';

    // Fetch the request
    const regReq = new sql.Request(transaction);
    const regResult = await regReq
      .input('regId', sql.Int, regId)
      .query(`
        SELECT id, emp_id, reg_date, requested_in, requested_out, status
        FROM att_regularization
        WHERE id = @regId
      `);

    if (!regResult.recordset.length) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Regularization request not found' });
    }

    const reg = regResult.recordset[0];

    if (reg.status !== 'PENDING') {
      await transaction.rollback();
      return res.status(409).json({ success: false, message: `Request is already ${reg.status}` });
    }

    // Update regularization record
    const updateReq = new sql.Request(transaction);
    await updateReq
      .input('regId',     sql.Int,          regId)
      .input('status',    sql.NVarChar(20), newStatus)
      .input('actionBy',  sql.Int,          hrEmpId)
      .input('hrRemarks', sql.NVarChar(500),remarks || null)
      .query(`
        UPDATE att_regularization
        SET status     = @status,
            action_by  = @actionBy,
            action_at  = GETDATE(),
            hr_remarks = @hrRemarks
        WHERE id = @regId
      `);

    // If approved – inject corrected punches into att_raw_punches and reprocess
    if (newStatus === 'APPROVED') {
      const attDate = reg.reg_date.toISOString().slice(0, 10);

      // First, flag old manual/regularized punches for this date as superseded
      const flagReq = new sql.Request(transaction);
      await flagReq
        .input('empId',   sql.Int,          reg.emp_id)
        .input('attDate', sql.Date,         attDate)
        .query(`
          UPDATE att_raw_punches
          SET is_superseded = 1
          WHERE emp_id = @empId
            AND CAST(punch_time AS DATE) = @attDate
            AND source IN ('MANUAL','REGULARIZED')
        `);

      // Insert corrected IN punch
      if (reg.requested_in) {
        const inReq = new sql.Request(transaction);
        await inReq
          .input('empId',     sql.Int,          reg.emp_id)
          .input('punchTime', sql.DateTime,     reg.requested_in)
          .input('regId',     sql.Int,          regId)
          .input('createdBy', sql.Int,          hrEmpId)
          .query(`
            INSERT INTO att_raw_punches (emp_id, punch_time, punch_type, source, ref_reg_id, created_by, is_superseded, created_at)
            VALUES (@empId, @punchTime, 'IN', 'REGULARIZED', @regId, @createdBy, 0, GETDATE())
          `);
      }

      // Insert corrected OUT punch
      if (reg.requested_out) {
        const outReq = new sql.Request(transaction);
        await outReq
          .input('empId',     sql.Int,          reg.emp_id)
          .input('punchTime', sql.DateTime,     reg.requested_out)
          .input('regId',     sql.Int,          regId)
          .input('createdBy', sql.Int,          hrEmpId)
          .query(`
            INSERT INTO att_raw_punches (emp_id, punch_time, punch_type, source, ref_reg_id, created_by, is_superseded, created_at)
            VALUES (@empId, @punchTime, 'OUT', 'REGULARIZED', @regId, @createdBy, 0, GETDATE())
          `);
      }

      // Mark att_daily as regularized
      const markReq = new sql.Request(transaction);
      await markReq
        .input('empId',   sql.Int,  reg.emp_id)
        .input('attDate', sql.Date, attDate)
        .query(`
          UPDATE att_daily
          SET is_regularized = 1
          WHERE emp_id = @empId AND att_date = @attDate
        `);

      await transaction.commit();

      // Reprocess daily record OUTSIDE transaction (MERGE on att_daily)
      await processDailyRecord(pool, reg.emp_id, attDate);
    } else {
      await transaction.commit();
    }

    // Notify employee
    await sendNotification(pool, {
      toEmpId  : reg.emp_id,
      fromEmpId: hrEmpId,
      type     : 'REGULARIZATION_UPDATE',
      message  : `Your regularization request for ${reg.reg_date.toISOString().slice(0,10)} has been ${newStatus}. ${remarks || ''}`.trim(),
      refId    : regId,
    });

    return res.json({
      success : true,
      message : `Regularization request ${newStatus.toLowerCase()} successfully`,
      id      : regId,
      status  : newStatus,
    });
  } catch (err) {
    try { await transaction.rollback(); } catch (_) {}
    logger.error('approveRegularization error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ---------------------------------------------------------------------------
// ── REPORT ──────────────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * GET /attendance/report
 * Detailed attendance report with date range, dept, and optional CSV export.
 */
exports.getAttendanceReport = async (req, res) => {
  try {
    const pool     = await getPool();
    const { fromDate, toDate, deptId, empId, status, format } = req.query;

    // --- Validation ---
    if (!fromDate) return res.status(400).json({ success: false, message: 'fromDate is required (YYYY-MM-DD)' });
    if (!toDate)   return res.status(400).json({ success: false, message: 'toDate is required (YYYY-MM-DD)' });

    const from = new Date(fromDate);
    const to   = new Date(toDate);
    if (isNaN(from.getTime()) || isNaN(to.getTime()))
      return res.status(400).json({ success: false, message: 'Invalid date format' });
    if (from > to)
      return res.status(400).json({ success: false, message: 'fromDate must be before or equal to toDate' });

    // Limit report range to 3 months to protect performance
    const diffDays = Math.round((to - from) / 86400000);
    if (diffDays > 92)
      return res.status(400).json({ success: false, message: 'Report date range cannot exceed 92 days' });

    const result = await pool.request()
      .input('fromDate', sql.Date,         fromDate)
      .input('toDate',   sql.Date,         toDate)
      .input('deptId',   sql.Int,          parseInt(deptId, 10) || null)
      .input('empId',    sql.Int,          parseInt(empId,  10) || null)
      .input('status',   sql.NVarChar(20), status || null)
      .query(`
        SELECT
          ad.att_date,
          e.emp_code,
          e.full_name,
          d.dept_name,
          e.designation,
          s.shift_name,
          s.start_time  AS shift_start,
          s.end_time    AS shift_end,
          ad.punch_in,
          ad.punch_out,
          ad.worked_mins,
          ad.ot_mins,
          ad.late_mins,
          ad.status,
          ad.is_regularized,
          ad.remarks
        FROM att_daily         ad
        INNER JOIN emp_master  e ON e.id = ad.emp_id
        INNER JOIN dept_master d ON d.id = e.dept_id
        LEFT  JOIN shift_master s ON s.id = e.shift_id
        WHERE ad.att_date BETWEEN @fromDate AND @toDate
          AND (@deptId IS NULL OR e.dept_id = @deptId)
          AND (@empId  IS NULL OR e.id      = @empId)
          AND (@status IS NULL OR ad.status = @status)
        ORDER BY ad.att_date, d.dept_name, e.full_name
      `);

    const rows = result.recordset;

    // CSV export
    if ((format || '').toLowerCase() === 'csv') {
      const headers = [
        'Date','Emp Code','Name','Department','Designation','Shift',
        'Shift Start','Shift End','In Time','Out Time',
        'Worked Mins','OT Mins','Late Mins','Status','Regularized','Remarks'
      ];

      const csvRows = rows.map(r => [
        r.att_date     ? r.att_date.toISOString().slice(0,10)  : '',
        r.emp_code     || '',
        r.full_name    || '',
        r.dept_name    || '',
        r.designation  || '',
        r.shift_name   || '',
        r.shift_start  || '',
        r.shift_end    || '',
        r.punch_in      ? new Date(r.punch_in).toISOString().replace('T',' ').slice(0,19) : '',
        r.punch_out     ? new Date(r.punch_out).toISOString().replace('T',' ').slice(0,19) : '',
        r.worked_mins  ?? '',
        r.ot_mins      ?? '',
        r.late_mins    ?? '',
        r.status       || '',
        r.is_regularized ? 'Yes' : 'No',
        (r.remarks || '').replace(/,/g, ';'),
      ].map(v => `"${v}"`).join(','));

      const csv = [headers.join(','), ...csvRows].join('\r\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="attendance_${fromDate}_to_${toDate}.csv"`);
      return res.send(csv);
    }

    return res.json({
      success  : true,
      fromDate,
      toDate,
      totalRows: rows.length,
      data     : rows,
    });
  } catch (err) {
    logger.error('getAttendanceReport error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};


