// HTTP handlers of the HR dashboard routes under /api/hr: read the request, call dashboard.service, send the answer.
import * as dashboardService from './dashboard.service.js';

/** A refused request (403 / 400 / 404) is answered as it is; any other error is a 500 with its message. */
function sendError(res, err, where) {
  if (err.isAnswer) return res.status(err.status).json({ success: false, message: err.message });
  if (where) console.error(`[dashboard] ${where} error:`, err.message);
  return res.status(500).json({ success: false, message: err.message });
}

/** GET handlers: { success, data }; `where` names the log line of a failure (claims / loans log nothing). */
const dataHandler = (load, where) => async (req, res) => {
  try {
    const data = await load();
    return res.json({ success: true, data });
  } catch (err) {
    return sendError(res, err, where);
  }
};

// GET /dashboard-stats, /dashboard, /dashboard/summary
export const getDashboardStats = dataHandler(dashboardService.getDashboardStats, 'getDashboardStats');

// GET /upcoming-birthdays, /upcoming-confirmations
export const getUpcomingBirthdays = dataHandler(dashboardService.getUpcomingBirthdays, 'getUpcomingBirthdays');
export const getUpcomingConfirmations = dataHandler(dashboardService.getUpcomingConfirmations, 'getUpcomingConfirmations');

// GET /tickets
export const getTickets = dataHandler(dashboardService.listTickets, 'getTickets');

// PUT /tickets/:id/resolve – body: { resolution_notes, newShiftId, attDate }
export async function resolveTicket(req, res) {
  try {
    await dashboardService.resolveTicket(req.params.id, req.body);
    return res.json({ success: true, message: 'Ticket resolved' });
  } catch (err) {
    return sendError(res, err, 'resolveTicket');
  }
}

// POST /notices – body: { category, title, body, valid_to }
export async function addNotice(req, res) {
  try {
    await dashboardService.addNotice(req.user, req.body);
    return res.json({ success: true, message: 'Notice added successfully' });
  } catch (err) {
    return sendError(res, err, 'addNotice');
  }
}

// DELETE /notices/:id
export async function deleteNotice(req, res) {
  try {
    await dashboardService.deleteNotice(req.user, req.params.id);
    return res.json({ success: true, message: 'Notice deleted successfully' });
  } catch (err) {
    return sendError(res, err, 'deleteNotice');
  }
}

// GET /claims, /loans
export const getClaims = dataHandler(dashboardService.listClaims, null);
export const getLoans = dataHandler(dashboardService.listActiveLoans, null);

// PUT /claims/:id – body: { status }
export async function updateClaimStatus(req, res) {
  try {
    const { status } = req.body;
    await dashboardService.setClaimStatus(req.params.id, status);
    return res.json({ success: true, message: `Claim ${status}` });
  } catch (err) {
    return sendError(res, err, null);
  }
}
