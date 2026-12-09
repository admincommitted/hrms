// HTTP handlers of /api/ess (employee self-service): read the request, call ess.service, send the answer.
// Every handler works on the signed-in employee, req.user.emp_id.
import * as essService from './ess.service.js';

/** A refused request (400) is answered as it is; any other error is logged and answered 500. */
function sendError(res, err, where) {
  if (err.isAnswer) return res.status(err.status).json({ success: false, message: err.message, ...err.extra });
  console.error(`[ESS ${where}]`, err);
  return res.status(500).json({ success: false, message: 'Internal server error', data: null });
}

/** Handlers that answer { success, message, data } and log a failure as [ESS <where>]. */
const handler = (run, message, where) => async (req, res) => {
  try {
    const data = await run(req);
    return res.json({ success: true, message, data });
  } catch (err) {
    return sendError(res, err, where);
  }
};

/** Handlers that answer { success, data } and a failure 500 { success: false, data: emptyData } without a log. */
const quietHandler = (run, emptyData) => async (req, res) => {
  try {
    const data = await run(req);
    return res.json({ success: true, data });
  } catch (err) {
    if (err.isAnswer) return res.status(err.status).json({ success: false, message: err.message, ...err.extra });
    return res.status(500).json({ success: false, data: emptyData });
  }
};

// GET /dashboard – today's attendance
export async function getDashboard(req, res) {
  try {
    const data = await essService.getDashboard(req.user.emp_id);
    return res.json({ success: true, data });
  } catch (err) {
    return sendError(res, err, 'getDashboard');
  }
}

// GET /attendance?month=&year=
export const getAttendance = handler((req) => essService.getAttendance(req.user.emp_id, req.query), 'Attendance fetched', 'getAttendance');

// GET /leave-balance
export const getLeaveBalance = handler((req) => essService.getLeaveBalance(req.user.emp_id), 'Leave balance fetched', 'getLeaveBalance');

// POST /leave – body: { leave_type_id, from_date, to_date, reason }
export async function applyLeave(req, res) {
  try {
    const data = await essService.applyLeave(req.user.emp_id, req.body);
    return res.status(201).json({ success: true, message: 'Leave application submitted. Awaiting approval.', data });
  } catch (err) {
    return sendError(res, err, 'applyLeave');
  }
}

// GET /announcements?limit=
export const getAnnouncements = handler((req) => essService.getAnnouncements(req.query), 'Announcements fetched', 'getAnnouncements');

// POST /grievance – body: { category, subject, description }
export async function raiseGrievance(req, res) {
  try {
    const grievanceId = await essService.raiseGrievance(req.user.emp_id, req.body);
    return res.status(201).json({
      success: true,
      message: 'Grievance raised successfully. HR will review and respond.',
      data: { grievance_id: grievanceId },
    });
  } catch (err) {
    return sendError(res, err, 'raiseGrievance');
  }
}

// GET /grievances
export const getMyGrievances = handler((req) => essService.getMyGrievances(req.user.emp_id), 'Grievances fetched', 'getMyGrievances');

// GET /notifications?unread_only=
export const getNotifications = handler((req) => essService.getNotifications(req.user.emp_id, req.query), 'Notifications fetched', 'getNotifications');

// PUT /notifications/read – body: { ids? }
export async function markNotificationsRead(req, res) {
  try {
    const message = await essService.markNotificationsRead(req.user.emp_id, req.body);
    return res.json({ success: true, message, data: null });
  } catch (err) {
    return sendError(res, err, 'markNotificationsRead');
  }
}

// POST /punch – body: { lat, lng }
export async function webPunch(req, res) {
  try {
    const empId = req.user.emp_id;
    const empCode = req.user.emp_code || String(empId);
    const { message, data } = await essService.webPunch(empId, empCode, req.body || {});
    return res.json({ success: true, message, data });
  } catch (err) {
    return sendError(res, err, 'webPunch');
  }
}

// GET /profile
export const getProfile = quietHandler((req) => essService.getProfile(req.user.emp_id), null);

// PUT /profile – only acknowledged, nothing is stored
export async function requestProfileUpdate(req, res) {
  return res.json({ success: true, message: 'Profile update requested' });
}

// GET /payslip/:month/:year (month and year come from the query string)
export const getPayslip = quietHandler((req) => essService.getPayslip(req.user.emp_id, req.query), null);

// GET /payslips
export const getPayslipHistory = quietHandler((req) => essService.getPayslipHistory(req.user.emp_id), []);

// GET /letters, /advances, /appraisals, /team
export const getLetters = quietHandler((req) => essService.getLetters(req.user.emp_id), []);
export const getAdvances = quietHandler((req) => essService.getAdvances(req.user.emp_id), []);
export const getAppraisals = quietHandler((req) => essService.getAppraisals(req.user.emp_id), []);
export const getTeam = quietHandler((req) => essService.getTeam(req.user.emp_id), []);
