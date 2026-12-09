// HTTP handlers of /api/overtime: read the request, call the overtime service, send the answer.
import * as overtime from './overtime.service.js';

/** An expected failure answers its status and message; anything else is logged and answers 500. */
function sendFailure(res, err, handlerName) {
  if (err instanceof overtime.OvertimeError) {
    return res.status(err.status).json({ success: false, message: err.message, data: null });
  }
  console.error(`[${handlerName}]`, err);
  return res.status(500).json({ success: false, message: 'Internal server error', data: null });
}

/** GET /api/overtime?status&emp_id&from_date&to_date&dept_id */
export async function listAllOT(req, res) {
  try {
    const rows = await overtime.listAllOT(req.query);
    return res.json({ success: true, message: 'OT requests fetched', data: rows });
  } catch (err) {
    return sendFailure(res, err, 'listAllOT');
  }
}

/** GET /api/overtime/my?month&year&status */
export async function getMyOT(req, res) {
  try {
    const empId = overtime.empIdOf(req.user);
    if (!empId) return res.json({ success: true, message: 'Your OT records', data: [] });
    const rows = await overtime.getMyOT(empId, req.query);
    return res.json({ success: true, message: 'Your OT records', data: rows });
  } catch (err) {
    return sendFailure(res, err, 'getMyOT');
  }
}

/** POST /api/overtime */
export async function requestOT(req, res) {
  try {
    const data = await overtime.requestOT(overtime.empIdOf(req.user), req.body);
    return res.status(201).json({ success: true, message: 'OT request submitted successfully', data });
  } catch (err) {
    return sendFailure(res, err, 'requestOT');
  }
}

/** PUT /api/overtime/:id/approve */
export async function approveOT(req, res) {
  try {
    const id = await overtime.decideOT(req.params.id, req.body, req.user, 'APPROVED', 'Approved');
    return res.json({ success: true, message: 'OT request approved', data: { id } });
  } catch (err) {
    return sendFailure(res, err, 'approveOT');
  }
}

/** PUT /api/overtime/:id/reject */
export async function rejectOT(req, res) {
  try {
    const id = await overtime.decideOT(req.params.id, req.body, req.user, 'REJECTED', 'Rejected');
    return res.json({ success: true, message: 'OT request rejected', data: { id } });
  } catch (err) {
    return sendFailure(res, err, 'rejectOT');
  }
}

/** GET /api/overtime/report?month&year&dept_id */
export async function getOTReport(req, res) {
  try {
    const report = await overtime.getOTReport(req.query);
    return res.json({ success: true, message: 'OT report fetched', data: report });
  } catch (err) {
    return sendFailure(res, err, 'getOTReport');
  }
}
