// HTTP handlers of /api/payroll: read the request, call the payroll service, send the answer.
// (A failure answers 500 without logging, as before; the payslip answers carry data instead of a message.)
import * as payroll from './payroll.service.js';

const INTERNAL_ERROR = { success: false, message: 'Internal server error' };

function sendFailure(res, err, errorBody = INTERNAL_ERROR) {
  if (err instanceof payroll.PayrollError) return res.status(err.status).json({ success: false, message: err.message });
  return res.status(500).json(errorBody);
}

/** GET /api/payroll/draft?month&year */
export async function getDraftPayroll(req, res) {
  try {
    const { month, year } = req.query;
    const rows = await payroll.getDraftPayroll(month, year);
    return res.json({ success: true, data: rows });
  } catch (err) {
    return sendFailure(res, err);
  }
}

/** POST /api/payroll/process { month, year, employee_ids } */
export async function processPayroll(req, res) {
  try {
    const counts = await payroll.processPayroll(req.body, req.user);
    return res.json({ success: true, data: counts });
  } catch (err) {
    return sendFailure(res, err);
  }
}

/** GET /api/payroll/:empId/payslip?month&year */
export async function getPayslip(req, res) {
  try {
    const { month, year } = req.query;
    const payslip = await payroll.getPayslip(req.params.empId, month, year);
    return res.json({ success: true, data: payslip });
  } catch (err) {
    return sendFailure(res, err, { success: false, data: null });
  }
}

/** GET /api/payroll/:empId/history */
export async function getPayslipHistory(req, res) {
  try {
    const rows = await payroll.getPayslipHistory(req.params.empId);
    return res.json({ success: true, data: rows });
  } catch (err) {
    return sendFailure(res, err, { success: false, data: [] });
  }
}

/** PUT /api/payroll/:payrollId/approve */
export async function approvePayroll(req, res) {
  try {
    await payroll.approvePayroll(req.params.payrollId, req.user);
    return res.json({ success: true, message: 'Payroll approved' });
  } catch (err) {
    return sendFailure(res, err);
  }
}

/** GET /api/payroll/summary?month&year */
export async function getPayrollSummary(req, res) {
  try {
    const { month, year } = req.query;
    const summary = await payroll.getPayrollSummary(month, year);
    return res.json({ success: true, data: summary });
  } catch (err) {
    return sendFailure(res, err);
  }
}

/** GET /api/payroll/report?month&year&dept_id */
export async function getPayrollReport(req, res) {
  try {
    const { month, year, dept_id } = req.query;
    const rows = await payroll.getPayrollReport({ month, year, dept_id });
    return res.json({ success: true, data: rows });
  } catch (err) {
    return sendFailure(res, err);
  }
}
