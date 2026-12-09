// HTTP handlers of /api/attendance: read the request, call the attendance service, send the answer.
import { logger } from '../../utils/index.js';
import * as attendance from './attendance.service.js';

const { AttendanceError } = attendance;

/** An expected failure answers its status and message; anything else is logged and answers 500. */
function sendFailure(res, err, handlerName) {
  if (err instanceof AttendanceError) return res.status(err.status).json({ success: false, message: err.message });
  logger.error(`${handlerName} error:`, err);
  return res.status(500).json({ success: false, message: 'Internal server error' });
}

const periodOf = (query) => ({ month: query.month, year: query.year });

/** GET /attendance/today */
export async function getTodayDashboard(req, res) {
  try {
    const { date, counts } = await attendance.getTodayDashboard();
    return res.json({ success: true, date, data: counts });
  } catch (err) {
    return sendFailure(res, err, 'getTodayDashboard');
  }
}

/** GET /attendance/daily */
export async function getDailyAttendance(req, res) {
  try {
    const { date, deptId, status, page, limit } = req.query;
    const { rows, pagination } = await attendance.getDailyAttendance({ date, deptId, status, page, limit });
    res.json({ success: true, data: rows, pagination });
  } catch (err) {
    console.error('getDailyAttendance err:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

/** GET /attendance/daily/:empId */
export async function getEmployeeDailyAttendance(req, res) {
  try {
    const { empId, month, year, rows } = await attendance.getEmployeeDailyAttendance(req.params.empId, periodOf(req.query));
    return res.json({ success: true, empId, month, year, data: rows });
  } catch (err) {
    return sendFailure(res, err, 'getEmployeeDailyAttendance');
  }
}

/** GET /attendance/monthly/:empId */
export async function getMonthlyAttendance(req, res) {
  try {
    const { empId, month, year, summary, grid } = await attendance.getMonthlyAttendance(req.params.empId, periodOf(req.query));
    return res.json({ success: true, empId, month, year, summary, data: grid });
  } catch (err) {
    return sendFailure(res, err, 'getMonthlyAttendance');
  }
}

/** GET /attendance/monthly-matrix */
export async function getMonthlyMatrix(req, res) {
  try {
    const matrix = await attendance.getMonthlyMatrix(periodOf(req.query));
    return res.json({ success: true, data: matrix });
  } catch (err) {
    return sendFailure(res, err, 'getMonthlyMatrix');
  }
}

/** GET /attendance/summary */
export async function getSummary(req, res) {
  try {
    const { month, year, deptId, empId } = req.query;
    const summary = await attendance.getSummary({ month, year, deptId, empId });
    return res.json({ success: true, month: summary.month, year: summary.year, data: summary.rows });
  } catch (err) {
    return sendFailure(res, err, 'getSummary');
  }
}

/** POST /attendance/punch */
export async function manualPunch(req, res) {
  try {
    const rawPunchId = await attendance.recordManualPunch(req.body, req.user);
    return res.status(201).json({
      success: true,
      message: 'Manual punch recorded and daily record updated',
      rawPunchId,
    });
  } catch (err) {
    return sendFailure(res, err, 'manualPunch');
  }
}

/** POST /attendance/raw-punch (no login: the device API key is checked by the service) */
export async function processRawPunch(req, res) {
  try {
    const { attDate, currentStatus } = await attendance.recordDevicePunch(req.headers['x-device-api-key'], req.body);
    return res.status(200).json({
      success: true,
      message: 'Punch received and processed',
      attDate,
      currentStatus,
    });
  } catch (err) {
    return sendFailure(res, err, 'processRawPunch');
  }
}

/** GET /attendance/regularization */
export async function getRegularizations(req, res) {
  try {
    const { status, deptId, empId, page, limit } = req.query;
    const list = await attendance.listRegularizations({ status, deptId, empId, page, limit });
    return res.json({ success: true, data: list.rows, page: list.page, limit: list.limit });
  } catch (err) {
    return sendFailure(res, err, 'getRegularizations');
  }
}

/** GET /attendance/regularization/my */
export async function getMyRegularizations(req, res) {
  try {
    const rows = await attendance.listMyRegularizations(req.user, periodOf(req.query));
    return res.json({ success: true, data: rows });
  } catch (err) {
    return sendFailure(res, err, 'getMyRegularizations');
  }
}

/** POST /attendance/regularization */
export async function submitRegularization(req, res) {
  try {
    const regId = await attendance.submitRegularization(req.user, req.body);
    return res.status(201).json({
      success: true,
      message: 'Regularization request submitted successfully',
      id: regId,
    });
  } catch (err) {
    return sendFailure(res, err, 'submitRegularization');
  }
}

/** PUT /attendance/regularization/:id */
export async function approveRegularization(req, res) {
  try {
    const { regId, newStatus } = await attendance.decideRegularization(req.params.id, req.body, req.user);
    return res.json({
      success: true,
      message: `Regularization request ${newStatus.toLowerCase()} successfully`,
      id: regId,
      status: newStatus,
    });
  } catch (err) {
    return sendFailure(res, err, 'approveRegularization');
  }
}

/** GET /attendance/report (?format=csv for a CSV download) */
export async function getAttendanceReport(req, res) {
  try {
    const { fromDate, toDate, deptId, empId, status, format } = req.query;
    const rows = await attendance.getAttendanceReportRows({ fromDate, toDate, deptId, empId, status });

    if ((format || '').toLowerCase() === 'csv') {
      const csv = attendance.attendanceReportCsv(rows);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="attendance_${fromDate}_to_${toDate}.csv"`);
      return res.send(csv);
    }

    return res.json({ success: true, fromDate, toDate, totalRows: rows.length, data: rows });
  } catch (err) {
    return sendFailure(res, err, 'getAttendanceReport');
  }
}
