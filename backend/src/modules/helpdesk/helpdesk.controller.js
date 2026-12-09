// HTTP handlers of /api/hr/helpdesk (tickets): read the request, call helpdesk.service, send the answer.
// Every answer is { success, message?, data }; failures carry data: null.
import * as helpdeskService from './helpdesk.service.js';

/** A refused request of the service (400 / 404) is answered as it says; anything else is logged and answered 500. */
function sendFailure(res, where, err) {
  if (err.isAnswer) return res.status(err.status).json({ success: false, message: err.message, data: null });
  console.error(`[${where}]`, err);
  return res.status(500).json({ success: false, message: 'Internal server error', data: null });
}

// GET /   (HR/Admin) ?status=&priority=&category=&emp_id=
export async function getHelpdeskTickets(req, res) {
  try {
    const data = await helpdeskService.listTickets(req.query);
    return res.json({ success: true, data });
  } catch (err) {
    return sendFailure(res, 'getHelpdeskTickets', err);
  }
}

// GET /:id
export async function getHelpdeskTicketById(req, res) {
  try {
    const data = await helpdeskService.getTicket(req.params.id);
    return res.json({ success: true, data });
  } catch (err) {
    return sendFailure(res, 'getHelpdeskTicketById', err);
  }
}

// POST /   { emp_id, category, subject, description?, priority? }
export async function createTicket(req, res) {
  try {
    const data = await helpdeskService.createTicket(req.body);
    return res.status(201).json({ success: true, message: 'Ticket raised successfully', data });
  } catch (err) {
    return sendFailure(res, 'createTicket', err);
  }
}

// PUT /:id   (HR/Admin) { status, reply_text, replied_by, assigned_to, priority }
export async function updateTicket(req, res) {
  try {
    const data = await helpdeskService.updateTicket(req.params.id, req.body);
    return res.json({ success: true, message: 'Ticket updated successfully', data });
  } catch (err) {
    return sendFailure(res, 'updateTicket', err);
  }
}
