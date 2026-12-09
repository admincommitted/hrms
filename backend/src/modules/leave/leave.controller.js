// HTTP handlers of /api/leave: read the request, call the leave service, send the answer.
import * as leave from './leave.service.js';

/** An expected failure answers its status and message; anything else is logged and answers 500. */
function sendFailure(res, err, handlerName) {
  if (err instanceof leave.LeaveError) {
    return res.status(err.status).json({ success: false, message: err.message, data: null });
  }
  console.error(`[${handlerName}]`, err);
  return res.status(500).json({ success: false, message: 'Internal server error', data: null });
}

/** GET /api/leave/balance/:empId */
export async function getEmployeeBalance(req, res) {
  try {
    const rows = await leave.getEmployeeBalance(req.params.empId);
    return res.json({ success: true, message: 'Leave balance fetched', data: rows });
  } catch (err) {
    return sendFailure(res, err, 'getEmployeeBalance');
  }
}

/** GET /api/leave/balance?dept_id&year */
export async function getAllBalances(req, res) {
  try {
    const rows = await leave.getAllBalances(req.query);
    return res.json({ success: true, message: 'All balances fetched', data: rows });
  } catch (err) {
    return sendFailure(res, err, 'getAllBalances');
  }
}

/** GET /api/leave/requests?status&dept_id&from_date&to_date&manager_id */
export async function getAllRequests(req, res) {
  try {
    const rows = await leave.getAllRequests(req.query);
    return res.json({ success: true, message: 'Leave requests fetched', data: rows });
  } catch (err) {
    return sendFailure(res, err, 'getAllRequests');
  }
}

/** GET /api/leave/requests/my?year&status */
export async function getMyRequests(req, res) {
  try {
    const rows = await leave.getMyRequests(req.user.emp_id, req.query);
    return res.json({ success: true, message: 'Your leave requests', data: rows });
  } catch (err) {
    return sendFailure(res, err, 'getMyRequests');
  }
}

/** POST /api/leave/requests */
export async function applyLeave(req, res) {
  try {
    const data = await leave.applyLeave(req.user.emp_id, req.body);
    return res.status(201).json({
      success: true,
      message: 'Leave applied successfully. Awaiting approval.',
      data,
    });
  } catch (err) {
    return sendFailure(res, err, 'applyLeave');
  }
}

/** PUT /api/leave/requests/:id/approve */
export async function approveLeave(req, res) {
  try {
    const { id } = req.params;
    await leave.approveLeave(id, req.user.emp_id, req.body);
    return res.json({ success: true, message: 'Leave request approved successfully', data: { id: parseInt(id) } });
  } catch (err) {
    return sendFailure(res, err, 'approveLeave');
  }
}

/** PUT /api/leave/requests/:id/reject */
export async function rejectLeave(req, res) {
  try {
    const { id } = req.params;
    await leave.rejectLeave(id, req.user.emp_id, req.body);
    return res.json({ success: true, message: 'Leave request rejected', data: { id: parseInt(id) } });
  } catch (err) {
    return sendFailure(res, err, 'rejectLeave');
  }
}

/** PUT /api/leave/requests/:id/cancel */
export async function cancelLeave(req, res) {
  try {
    const { id } = req.params;
    await leave.cancelLeave(id, req.user.emp_id);
    return res.json({ success: true, message: 'Leave request cancelled', data: { id: parseInt(id) } });
  } catch (err) {
    return sendFailure(res, err, 'cancelLeave');
  }
}

/** GET /api/leave/calendar/:month/:year */
export async function getLeaveCalendar(req, res) {
  try {
    const { month, year } = req.params;
    const rows = await leave.getLeaveCalendar(month, year);
    return res.json({ success: true, message: 'Leave calendar fetched', data: rows });
  } catch (err) {
    return sendFailure(res, err, 'getLeaveCalendar');
  }
}

/** GET /api/leave/entitlement */
export async function getEntitlement(req, res) {
  try {
    const rows = await leave.getEntitlement();
    return res.json({ success: true, message: 'Leave entitlement fetched', data: rows });
  } catch (err) {
    return sendFailure(res, err, 'getEntitlement');
  }
}

/** POST /api/leave/credit */
export async function creditLeave(req, res) {
  try {
    const { message, data } = await leave.creditLeave(req.body);
    return res.json({ success: true, message, data });
  } catch (err) {
    return sendFailure(res, err, 'creditLeave');
  }
}
