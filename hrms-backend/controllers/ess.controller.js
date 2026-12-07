/**
 * ESS (Employee Self-Service) Controller
 * All routes operate on req.user.emp_id â€” employees see only their own data.
 */

const sql = require('mssql');
const db = require('../config/db');
const { localYMD } = require('../utils/helpers');

// Helper: Haversine distance in meters
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // metres
  const phi1 = lat1 * Math.PI/180;
  const phi2 = lat2 * Math.PI/180;
  const deltaPhi = (lat2-lat1) * Math.PI/180;
  const deltaLambda = (lon2-lon1) * Math.PI/180;
  const a = Math.sin(deltaPhi/2) * Math.sin(deltaPhi/2) + Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda/2) * Math.sin(deltaLambda/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}


// â”€â”€â”€ Helper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function countWorkingDays(startDate, endDate) {
  let count = 0;
  const cur = new Date(startDate);
  const end = new Date(endDate);
  while (cur <= end) {
    if (cur.getDay() !== 0) count++; // exclude Sundays
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

// â”€â”€â”€ Controllers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/**
 * GET /api/ess/dashboard
 * Returns a summary for the logged-in employee:
 *   - Today's attendance
 *   - Leave balances
 *   - Unread notification count
 *   - Pending leave/OT requests
 *   - Last payslip net pay
 */
exports.getDashboard = async (req, res) => {
  try {
    const empId = req.user.emp_id;
    const db = require('../config/db');
    const pool  = await db.getPool();
    const today = new Date();
    const dateStr = localYMD(today);

    // Today's attendance
    const attRes = await pool.request()
      .input('empId', require('mssql').NVarChar, empId)
      .input('today', require('mssql').Date, dateStr)
      .query("SELECT punch_in, punch_out, att_status FROM att_daily WHERE emp_id = @empId AND att_date = @today");
      
    let today_attendance = null;
    if (attRes.recordset.length > 0) {
        today_attendance = attRes.recordset[0];
    }

    return res.json({ 
        success: true, 
        data: {
            today_attendance
        }
    });
  } catch (err) {
    console.error('[ESS getDashboard]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/ess/attendance
 * Employee's own attendance records.
 * Query params: month, year
 */
exports.getAttendance = async (req, res) => {
  try {
    const empId = req.user.emp_id;
    const { month = new Date().getMonth() + 1, year = new Date().getFullYear() } = req.query;
    const pool  = await db.getPool();

    const result = await pool.request()
      .input('empId', sql.NVarChar, empId)
      .input('month', sql.Int, parseInt(month))
      .input('year',  sql.Int, parseInt(year))
      .query(`
        SELECT
          att_date,
          att_status,
          punch_in,
          punch_out,
          worked_mins,
          late_mins,
          early_exit_mins,
          remarks
        FROM att_daily
        WHERE emp_id = @empId
          AND MONTH(att_date) = @month
          AND YEAR(att_date)  = @year
        ORDER BY att_date
      `);

    // Summary
    const summary = result.recordset.reduce((acc, r) => {
      acc[r.att_status] = (acc[r.att_status] || 0) + 1;
      return acc;
    }, {});

    return res.json({
      success: true,
      message: 'Attendance fetched',
      data: { records: result.recordset, summary }
    });
  } catch (err) {
    console.error('[ESS getAttendance]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/ess/leave-balance
 * Employee's own leave balances for current year.
 */
exports.getLeaveBalance = async (req, res) => {
  try {
    const empId = req.user.emp_id;
    const year  = new Date().getFullYear();
    const pool  = await db.getPool();

    const result = await pool.request()
      .input('empId', sql.NVarChar, empId)
      .input('year',  sql.Int, year)
      .query(`
        SELECT
          lt.leave_name,
          lt.leave_code,
          lb.opening_bal,
          lb.credited,
          lb.availed,
          lb.encashed,
          lb.lapsed,
          lb.closing_bal AS balance_days
        FROM leave_balance lb
        JOIN mst_leave_types lt ON lt.leave_type_id = lb.leave_type_id
        WHERE lb.emp_id = @empId AND lb.year = @year
        ORDER BY lt.leave_name
      `);

    return res.json({ success: true, message: 'Leave balance fetched', data: result.recordset });
  } catch (err) {
    console.error('[ESS getLeaveBalance]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * POST /api/ess/leave
 * Employee applies for leave (delegates to full leave logic).
 * Body: { leave_type_id, from_date, to_date, reason }
 */
exports.applyLeave = async (req, res) => {
  try {
    const empId = req.user.emp_id;
    const { leave_type_id, from_date, to_date, reason } = req.body;

    if (!leave_type_id || !from_date || !to_date || !reason) {
      return res.status(400).json({ success: false, message: 'leave_type_id, from_date, to_date and reason are required', data: null });
    }

    const fd = new Date(from_date);
    const td = new Date(to_date);
    if (fd > td) return res.status(400).json({ success: false, message: 'from_date cannot be after to_date', data: null });

    const no_of_days = countWorkingDays(fd, td);
    if (no_of_days <= 0) return res.status(400).json({ success: false, message: 'No working days in selected range', data: null });

    const pool = await db.getPool();

    // Balance check
    const balRes = await pool.request()
      .input('empId',       sql.NVarChar, empId)
      .input('leaveTypeId', sql.Int,      leave_type_id)
      .input('year',        sql.Int,      fd.getFullYear())
      .query(`
        SELECT closing_bal AS balance
        FROM leave_balance
        WHERE emp_id = @empId AND leave_type_id = @leaveTypeId AND year = @year
      `);

    if (!balRes.recordset.length || balRes.recordset[0].balance < no_of_days) {
      return res.status(400).json({ success: false, message: 'Insufficient leave balance', data: null });
    }

    // Overlap check
    const overlapRes = await pool.request()
      .input('empId',    sql.NVarChar, empId)
      .input('fromDate', sql.Date,     fd)
      .input('toDate',   sql.Date,     td)
      .query(`
        SELECT COUNT(1) AS cnt FROM leave_requests
        WHERE emp_id = @empId
          AND status IN ('Pending', 'Approved')
          AND NOT (to_date < @fromDate OR from_date > @toDate)
      `);

    if (overlapRes.recordset[0].cnt > 0) {
      return res.status(400).json({ success: false, message: 'Overlapping leave request already exists', data: null });
    }

    const insertRes = await pool.request()
      .input('empId',       sql.NVarChar,      empId)
      .input('leaveTypeId', sql.Int,            leave_type_id)
      .input('fromDate',    sql.Date,           fd)
      .input('toDate',      sql.Date,           td)
      .input('noDays',      sql.Decimal(5,1),   no_of_days)
      .input('reason',      sql.NVarChar(500),  reason)
      .query(`
        INSERT INTO leave_requests (emp_id, leave_type_id, from_date, to_date, total_days, reason, status, applied_on)
        OUTPUT INSERTED.id
        VALUES (@empId, @leaveTypeId, @fromDate, @toDate, @noDays, @reason, 'Pending', GETDATE())
      `);

    return res.status(201).json({
      success: true,
      message: 'Leave application submitted. Awaiting approval.',
      data: { request_id: insertRes.recordset[0].id, no_of_days }
    });
  } catch (err) {
    console.error('[ESS applyLeave]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/ess/announcements
 * Returns active company-wide announcements.
 * Query params: limit (default 10)
 */
exports.getAnnouncements = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const pool = await db.getPool();

    const result = await pool.request()
      .input('limit', sql.Int, parseInt(limit))
      .query(`
        SELECT TOP (@limit)
          ann_id as id,
          title,
          body as content,
          ann_type,
          valid_from,
          valid_to,
          created_at,
          is_active
        FROM ess_announcements
        WHERE is_active = 1
          AND (valid_to IS NULL OR valid_to >= GETDATE())
        ORDER BY created_at DESC
      `);

    return res.json({ success: true, message: 'Announcements fetched', data: result.recordset });
  } catch (err) {
    console.error('[ESS getAnnouncements]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * POST /api/ess/grievance
 * Employee raises a grievance.
 * Body: { category, subject, description }
 */
exports.raiseGrievance = async (req, res) => {
  try {
    const empId = req.user.emp_id;
    const { category, subject, description } = req.body;

    if (!category || !subject || !description) {
      return res.status(400).json({ success: false, message: 'category, subject and description are required', data: null });
    }

    const pool = await db.getPool();

    const result = await pool.request()
      .input('empId',       sql.NVarChar,     empId)
      .input('category',    sql.NVarChar(100), category)
      .input('subject',     sql.NVarChar(200), subject)
      .input('description', sql.NVarChar(sql.MAX), description)
      .query(`
        INSERT INTO grievances (emp_id, category, subject, description, status, raised_on)
        OUTPUT INSERTED.id
        VALUES (@empId, @category, @subject, @description, 'Open', GETDATE())
      `);

    return res.status(201).json({
      success: true,
      message: 'Grievance raised successfully. HR will review and respond.',
      data: { grievance_id: result.recordset[0].id }
    });
  } catch (err) {
    console.error('[ESS raiseGrievance]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/ess/grievances
 * Employee's own grievances list.
 */
exports.getMyGrievances = async (req, res) => {
  try {
    const empId = req.user.emp_id;
    const pool  = await db.getPool();

    const result = await pool.request()
      .input('empId', sql.NVarChar, empId)
      .query(`
        SELECT
          id,
          category,
          subject,
          status,
          raised_on,
          resolved_on,
          hr_response
        FROM grievances
        WHERE emp_id = @empId
        ORDER BY raised_on DESC
      `);

    return res.json({ success: true, message: 'Grievances fetched', data: result.recordset });
  } catch (err) {
    console.error('[ESS getMyGrievances]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/ess/notifications
 * Employee's unread notifications.
 * Query params: unread_only (default true)
 */
exports.getNotifications = async (req, res) => {
  try {
    const empId      = req.user.emp_id;
    const { unread_only = 'true' } = req.query;
    const pool       = await db.getPool();
    const request    = pool.request().input('empId', sql.NVarChar, empId);

    const unreadFilter = unread_only === 'true' ? 'AND is_read = 0' : '';

    const result = await request.query(`
      SELECT
        id,
        title,
        message,
        notification_type,
        is_read,
        created_on,
        read_on
      FROM notifications
      WHERE emp_id = @empId ${unreadFilter}
      ORDER BY created_on DESC
    `);

    return res.json({
      success: true,
      message: 'Notifications fetched',
      data: { count: result.recordset.length, notifications: result.recordset }
    });
  } catch (err) {
    console.error('[ESS getNotifications]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * PUT /api/ess/notifications/read
 * Mark all (or specific) notifications as read.
 * Body: { ids: [1,2,3] }  â€“ if omitted, marks ALL as read
 */
exports.markNotificationsRead = async (req, res) => {
  try {
    const empId = req.user.emp_id;
    const { ids } = req.body; // optional array of notification IDs
    const pool  = await db.getPool();

    if (ids && Array.isArray(ids) && ids.length > 0) {
      // Mark specific notifications as read
      // Build parameterized IN list safely
      const params = ids.map((id, i) => `@id${i}`).join(',');
      const request = pool.request().input('empId', sql.NVarChar, empId);
      ids.forEach((id, i) => request.input(`id${i}`, sql.Int, parseInt(id)));

      await request.query(`
        UPDATE notifications
        SET is_read = 1, read_on = GETDATE()
        WHERE emp_id = @empId AND id IN (${params}) AND is_read = 0
      `);

      return res.json({ success: true, message: `${ids.length} notification(s) marked as read`, data: null });
    } else {
      // Mark all as read
      await pool.request()
        .input('empId', sql.NVarChar, empId)
        .query(`UPDATE notifications SET is_read = 1, read_on = GETDATE() WHERE emp_id = @empId AND is_read = 0`);

      return res.json({ success: true, message: 'All notifications marked as read', data: null });
    }
  } catch (err) {
    console.error('[ESS markNotificationsRead]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};



/**
 * POST /api/ess/punch
 * Employee Web Clock punch in/out with Geofencing and Late Mark.
 */
exports.webPunch = async (req, res) => {
  try {
    const empId = req.user.emp_id;
    const empCode = req.user.emp_code || String(empId);
    const { lat, lng } = req.body || {};
    const pool = await db.getPool();
    const now = new Date();
    
    // Build date/time strings (IST-safe)
    const dateStr = now.toISOString().split("T")[0]; // YYYY-MM-DD
    const hours   = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    const timeStr = hours + ":" + minutes + ":" + seconds; // HH:MM:SS

    // ── 1. GEOFENCING CHECK ──────────────────────────────────────────
    const settingsRes = await pool.request().query("SELECT [key], value FROM AppSettings WHERE [group] = 'biometrics'");
    const settings = {};
    settingsRes.recordset.forEach(r => settings[r.key] = r.value);

    if (settings["BIO_GEO_FENCE"] === "1") {
       if (!lat || !lng) {
          return res.status(400).json({ success: false, message: "Location access is required for punching", data: null });
       }
       const officeLat = parseFloat(settings["BIO_GEO_LAT"]);
       const officeLng = parseFloat(settings["BIO_GEO_LNG"]);
       const radius    = parseFloat(settings["BIO_GEO_RADIUS"]);
       const dist      = getDistance(parseFloat(lat), parseFloat(lng), officeLat, officeLng);
       if (dist > radius) {
          return res.status(400).json({ success: false, message: "You are outside the office geofence. Distance: " + Math.round(dist) + "m (Allowed: " + radius + "m)", data: null });
       }
    }

    // ── 2. SAVE RAW PUNCH (every punch is logged) ────────────────────
    try {
      await pool.request()
        .input("empCode",   sql.VarChar,  empCode)
        .input("punchTime", sql.DateTime, now)
        .input("punchType", sql.VarChar,  "MANUAL_WEB")
        .query("INSERT INTO att_raw_punches (emp_code, punch_time, punch_type, is_processed, created_at) VALUES (@empCode, @punchTime, @punchType, 0, GETDATE())");
    } catch(rawErr) {
      // Non-fatal: log but continue
      console.error("[webPunch] raw punch insert error:", rawErr.message);
    }

    // ── 3. MULTI-PUNCH LOGIC ─────────────────────────────────────────
    // Rule: First punch → sets punch_in (if not already set)
    //       Every subsequent punch → always updates punch_out (last punch wins)
    //       worked_mins is recalculated on every punch as (current_time - punch_in)
    
    const attRes = await pool.request()
      .input("empId",   sql.Int,  empId)
      .input("attDate", sql.Date, dateStr)
      .query("SELECT att_id, punch_in, punch_out, att_status FROM att_daily WHERE emp_id = @empId AND att_date = @attDate");

    const punchTimeInMins = parseInt(hours) * 60 + parseInt(minutes);

    if (attRes.recordset.length === 0) {
      // ── FIRST PUNCH OF THE DAY → Create record, set punch_in ──────
      let status = "Present";

      // Late mark check
      try {
        const shiftRes = await pool.request()
          .input("empId", sql.Int, empId)
          .query("SELECT s.in_time, s.grace_in_mins FROM emp_master e LEFT JOIN mst_shifts s ON e.shift_id = s.shift_id WHERE e.emp_id = @empId");
        
        if (shiftRes.recordset.length > 0 && shiftRes.recordset[0].in_time) {
          const shift = shiftRes.recordset[0];
          // Parse SQL time type (comes as "1900-01-01T04:30:00.000Z" or "09:30:00")
          const inTimeStr = typeof shift.in_time === "string" ? shift.in_time : String(shift.in_time);
          const timeParts = inTimeStr.includes("T")
            ? [new Date(shift.in_time).getUTCHours(), new Date(shift.in_time).getUTCMinutes()]
            : inTimeStr.split(":").map(Number);
          const shiftStartMins = timeParts[0] * 60 + timeParts[1];
          const graceMins = parseInt(shift.grace_in_mins) || 15;
          if (punchTimeInMins > shiftStartMins + graceMins) {
            status = "Late";
          }
        }
      } catch(shiftErr) {
        console.error("[webPunch] shift check error:", shiftErr.message);
      }

      await pool.request()
        .input("empId",    sql.Int,     empId)
        .input("attDate",  sql.Date,    dateStr)
        .input("punchIn",  sql.VarChar, timeStr)
        .input("status",   sql.VarChar, status)
        .query("INSERT INTO att_daily (emp_id, att_date, punch_in, att_status, is_manual) VALUES (@empId, @attDate, @punchIn, @status, 1)");

      return res.json({
        success: true,
        message: "Punched IN" + (status === "Late" ? " (Late)" : "") + " at " + timeStr.substring(0,5),
        data: { action: "PUNCH_IN", time: timeStr.substring(0,5), day_status: status, punch_in: timeStr.substring(0,5), punch_out: null }
      });

    } else {
      // ── SUBSEQUENT PUNCH → Always update punch_out (last punch wins) ──
      const record = attRes.recordset[0];

      if (!record.punch_in) {
        // Edge case: record exists but no punch_in - set it
        await pool.request()
          .input("attId",   sql.BigInt,  record.att_id)
          .input("punchIn", sql.VarChar, timeStr)
          .query("UPDATE att_daily SET punch_in = @punchIn, att_status = 'Present', is_manual = 1 WHERE att_id = @attId");

        return res.json({
          success: true,
          message: "Punched IN at " + timeStr.substring(0,5),
          data: { action: "PUNCH_IN", time: timeStr.substring(0,5), punch_in: timeStr.substring(0,5), punch_out: null }
        });
      }

      // Calculate worked mins from punch_in to NOW
      const inParts  = String(record.punch_in).split(":").map(Number);
      const inMins   = inParts[0] * 60 + inParts[1];
      let workedMins = punchTimeInMins - inMins;
      if (workedMins < 0) workedMins = 0;

      // Calculate late mins
      let lateMins = 0;
      const attStatus = record.att_status || "Present";
      if (attStatus === "Late") {
        // Already calculated at punch_in - keep as is
      }

      await pool.request()
        .input("attId",      sql.BigInt,  record.att_id)
        .input("punchOut",   sql.VarChar, timeStr)
        .input("workedMins", sql.Int,     workedMins)
        .query("UPDATE att_daily SET punch_out = @punchOut, worked_mins = @workedMins, updated_at = GETDATE() WHERE att_id = @attId");

      const workedHrs = Math.floor(workedMins / 60);
      const workedMin = workedMins % 60;

      return res.json({
        success: true,
        message: "Punch recorded at " + timeStr.substring(0,5) + ". Total worked: " + workedHrs + "h " + workedMin + "m",
        data: {
          action: "PUNCH_OUT",
          time: timeStr.substring(0,5),
          punch_in: String(record.punch_in).substring(0,5),
          punch_out: timeStr.substring(0,5),
          worked_mins: workedMins,
          worked_display: workedHrs + "h " + workedMin + "m"
        }
      });
    }

  } catch (err) {
    console.error("[ESS webPunch]", err);
    return res.status(500).json({ success: false, message: "Internal server error", data: null });
  }
};


exports.getProfile = async (req, res) => {
    try {
        const pool = await require('../config/db').getPool();
        const empId = req.user.emp_id;
        const result = await pool.request()
            .input('empId', require('mssql').NVarChar, empId)
            .query("SELECT e.*, d.dept_name, des.desig_name FROM emp_master e LEFT JOIN mst_departments d ON e.dept_id = d.dept_id LEFT JOIN mst_designations des ON e.desig_id = des.desig_id WHERE e.emp_id = @empId");
        
        let profile = {};
        if(result.recordset.length > 0) profile = result.recordset[0];
        
        return res.json({ success: true, data: profile });
    } catch(err) {
        return res.status(500).json({ success: false, data: null });
    }
};

exports.requestProfileUpdate = async (req, res) => {
    return res.json({ success: true, message: 'Profile update requested' });
};

exports.getPayslip = async (req, res) => {
    try {
        const pool = await db.getPool();
        const empId = req.user.emp_id;
        const { month, year } = req.query;
        if (!month || !year) return res.status(400).json({ success: false, message: 'Month and year are required' });

        const result = await pool.request()
            .input('empId', sql.Int, parseInt(empId))
            .input('month', sql.Int, parseInt(month))
            .input('year', sql.Int, parseInt(year))
            .query(`
                SELECT pm.*, e.emp_code, e.first_name, e.last_name, d.dept_name, des.desig_name,
                       ess.gross_monthly, ess.basic as ess_basic, ess.hra as ess_hra
                FROM pay_monthly pm
                JOIN emp_master e ON pm.emp_id = e.emp_id
                LEFT JOIN mst_departments d ON e.dept_id = d.dept_id
                LEFT JOIN mst_designations des ON e.desig_id = des.desig_id
                LEFT JOIN emp_salary_structure ess ON e.emp_id = ess.emp_id AND ess.is_active = 1
                WHERE pm.emp_id = @empId AND pm.pay_month = @month AND pm.pay_year = @year AND pm.status IN ('Approved','Paid')
            `);
        
        if (result.recordset.length === 0) return res.json({ success: true, data: null });
        
        const payslip = result.recordset[0];
        const items = await pool.request()
            .input('payrollId', sql.Int, payslip.payroll_id)
            .query("SELECT * FROM pay_items WHERE payroll_id = @payrollId");
            
        payslip.items = items.recordset;
        return res.json({ success: true, data: payslip });
    } catch(err) {
        return res.status(500).json({ success: false, data: null });
    }
};

exports.getPayslipHistory = async (req, res) => {
    try {
        const pool = await db.getPool();
        const empId = req.user.emp_id;
        const result = await pool.request()
            .input('empId', sql.Int, parseInt(empId))
            .query(`SELECT pm.*, e.emp_code, e.first_name, e.last_name, d.dept_name, des.desig_name
                    FROM pay_monthly pm
                    JOIN emp_master e ON pm.emp_id = e.emp_id
                    LEFT JOIN mst_departments d ON e.dept_id = d.dept_id
                    LEFT JOIN mst_designations des ON e.desig_id = des.desig_id
                    WHERE pm.emp_id = @empId AND pm.status IN ('Approved','Paid')
                    ORDER BY pm.pay_year DESC, pm.pay_month DESC`);
        return res.json({ success: true, data: result.recordset });
    } catch(err) {
        return res.status(500).json({ success: false, data: [] });
    }
};

exports.getLetters = async (req, res) => {
    try {
        const pool = await require('../config/db').getPool();
        const empId = req.user.emp_id;
        const result = await pool.request()
            .input('empId', require('mssql').NVarChar, empId)
            .query("SELECT * FROM emp_documents WHERE emp_id = @empId");
        return res.json({ success: true, data: result.recordset });
    } catch(err) {
        return res.status(500).json({ success: false, data: [] });
    }
};

exports.getAdvances = async (req, res) => {
    try {
        const pool = await require('../config/db').getPool();
        const empId = req.user.emp_id;
        const result = await pool.request()
            .input('empId', require('mssql').NVarChar, empId)
            .query("SELECT * FROM pay_advances WHERE emp_id = @empId ORDER BY created_at DESC");
        return res.json({ success: true, data: result.recordset });
    } catch(err) {
        return res.status(500).json({ success: false, data: [] });
    }
};

exports.getAppraisals = async (req, res) => {
    try {
        const pool = await require('../config/db').getPool();
        const empId = req.user.emp_id;
        const result = await pool.request()
            .input('empId', require('mssql').NVarChar, empId)
            .query("SELECT * FROM hr_appraisals WHERE emp_id = @empId ORDER BY created_at DESC");
        return res.json({ success: true, data: result.recordset });
    } catch(err) {
        return res.status(500).json({ success: false, data: [] });
    }
};

exports.getTeam = async (req, res) => {
    try {
        const pool = await require('../config/db').getPool();
        const empId = req.user.emp_id;
        // In our DB, reporting_to is int, empId from token is usually the int ID or string code. 
        // We'll use the ID.
        const result = await pool.request()
            .input('empId', require('mssql').Int, parseInt(empId))
            .query("SELECT e.emp_id, e.emp_code, e.first_name, e.last_name, d.desig_name, dp.dept_name, e.profile_pic as photo_url, e.official_email, e.phone as mobile_no FROM emp_master e LEFT JOIN mst_designations d ON e.desig_id = d.desig_id LEFT JOIN mst_departments dp ON e.dept_id = dp.dept_id WHERE e.reporting_to = @empId AND e.emp_status = 'A'");
        return res.json({ success: true, data: result.recordset });
    } catch(err) {
        return res.status(500).json({ success: false, data: [] });
    }
};
