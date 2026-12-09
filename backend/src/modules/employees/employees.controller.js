// HTTP handlers of the employee records (/api/employees and /api/hr/employees): read the request, call
// employees.service, send the answer.
import * as employeesService from './employees.service.js';

/** A refused request (400 / 403 / 404 / 409) is answered as it is; any other error is a 500 with the reason. */
function sendError(res, err, where, message) {
  if (err.isAnswer) return res.status(err.status).json({ success: false, message: err.message });
  console.error(`[employee.controller] ${where}:`, err);
  return res.status(500).json({ success: false, message, error: err.message });
}

// GET /  (HR) — query: dept_id, desig_id, status, search, page, limit
export async function getAllEmployees(req, res) {
  try {
    const { rows, total, page, limit, totalPages } = await employeesService.listEmployees(req.query);
    return res.status(200).json({ success: true, data: rows, total, page, limit, totalPages });
  } catch (err) {
    return sendError(res, err, 'getAllEmployees', 'Failed to fetch employees.');
  }
}

// GET /:id  (self or HR)
export async function getEmployeeById(req, res) {
  try {
    const data = await employeesService.getEmployee(req.params.id, req.user);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return sendError(res, err, 'getEmployeeById', 'Failed to fetch employee.');
  }
}

// POST /  (HR)
export async function createEmployee(req, res) {
  try {
    const data = await employeesService.createEmployee(req.body, req.user);
    return res.status(201).json({ success: true, message: 'Employee created successfully.', data });
  } catch (err) {
    return sendError(res, err, 'createEmployee', 'Failed to create employee.');
  }
}

// PUT /:id  (HR)
export async function updateEmployee(req, res) {
  try {
    await employeesService.updateEmployee(req.params.id, req.body);
    return res.status(200).json({ success: true, message: 'Employee updated successfully.' });
  } catch (err) {
    return sendError(res, err, 'updateEmployee', 'Failed to update employee.');
  }
}

// PATCH /:id/status  (HR) — body: { status: 'ACTIVE' | 'INACTIVE' }
export async function updateEmployeeStatus(req, res) {
  try {
    const status = await employeesService.setEmployeeStatus(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: `Employee ${status === 'ACTIVE' ? 'activated' : 'deactivated'} successfully.`,
    });
  } catch (err) {
    return sendError(res, err, 'updateEmployeeStatus', 'Failed to update employee status.');
  }
}

// GET /:id/documents  (self or HR)
export async function getEmployeeDocuments(req, res) {
  try {
    const rows = await employeesService.listDocuments(req.params.id, req.user);
    return res.status(200).json({ success: true, data: rows, total: rows.length });
  } catch (err) {
    return sendError(res, err, 'getEmployeeDocuments', 'Failed to fetch documents.');
  }
}

// POST /:id/documents  (HR) — body: { doc_type, doc_name, doc_url, expiry_date? }
export async function uploadEmployeeDocument(req, res) {
  try {
    const data = await employeesService.addDocument(req.params.id, req.body, req.user);
    return res.status(201).json({ success: true, message: 'Document uploaded successfully.', data });
  } catch (err) {
    return sendError(res, err, 'uploadEmployeeDocument', 'Failed to upload document.');
  }
}

// GET /:id/salary-structure  (self or HR)
export async function getSalaryStructure(req, res) {
  try {
    const revisions = await employeesService.listSalaryRevisions(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      data: {
        current: revisions[0], // latest revision
        history: revisions.slice(1), // prior revisions
      },
      total: revisions.length,
    });
  } catch (err) {
    return sendError(res, err, 'getSalaryStructure', 'Failed to fetch salary structure.');
  }
}

// POST /:id/salary-structure  (HR)
export async function upsertSalaryStructure(req, res) {
  try {
    const data = await employeesService.addSalaryRevision(req.params.id, req.body, req.user);
    return res.status(201).json({ success: true, message: 'Salary structure saved successfully.', data });
  } catch (err) {
    return sendError(res, err, 'upsertSalaryStructure', 'Failed to save salary structure.');
  }
}

// GET /:id/bank  (self or HR)
export async function getBankDetails(req, res) {
  try {
    const data = await employeesService.listBankAccounts(req.params.id, req.user);
    return res.status(200).json({ success: true, data, total: data.length });
  } catch (err) {
    return sendError(res, err, 'getBankDetails', 'Failed to fetch bank details.');
  }
}

// POST /:id/bank  (self or HR)
export async function addBankDetails(req, res) {
  try {
    const data = await employeesService.addBankAccount(req.params.id, req.body, req.user);
    return res.status(201).json({ success: true, message: 'Bank account added successfully.', data });
  } catch (err) {
    return sendError(res, err, 'addBankDetails', 'Failed to add bank details.');
  }
}

// GET /stats/summary  (HR)
export async function getStatsSummary(req, res) {
  try {
    const data = await employeesService.getStatsSummary();
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return sendError(res, err, 'getStatsSummary', 'Failed to fetch stats summary.');
  }
}

// GET /:id/loans  (self or HR)
export async function getEmployeeLoans(req, res) {
  try {
    const { loans, summary } = await employeesService.listLoans(req.params.id, req.user);
    return res.status(200).json({ success: true, data: loans, summary });
  } catch (err) {
    return sendError(res, err, 'getEmployeeLoans', 'Failed to fetch loans.');
  }
}

// POST /:id/loans  (HR)
export async function addEmployeeLoan(req, res) {
  try {
    const data = await employeesService.addLoan(req.params.id, req.body);
    return res.status(201).json({ success: true, message: 'Loan added successfully.', data });
  } catch (err) {
    return sendError(res, err, 'addEmployeeLoan', 'Failed to add loan.');
  }
}

// POST /:id/leave-balance  (HR) — body: { cl, sl, el, ml }
export async function upsertLeaveBalance(req, res) {
  try {
    await employeesService.setLeaveBalance(req.params.id, req.body);
    return res.json({ success: true, message: 'Leave balance updated successfully' });
  } catch (err) {
    console.error('[upsertLeaveBalance]', err);
    return res.status(500).json({ success: false, message: 'Failed to update leave balance', error: err.message });
  }
}

// ── assets, TDS & F&F: an error answers 500 with its own message ─────────────
const sendPlainError = (res, err) => res.status(500).json({ success: false, message: err.message });

// GET /:id/assets
export async function getEmployeeAssets(req, res) {
  try {
    const data = await employeesService.listAssets(req.params.id);
    return res.json({ success: true, data });
  } catch (err) {
    return sendPlainError(res, err);
  }
}

// POST /:id/assets  (HR)
export async function addEmployeeAsset(req, res) {
  try {
    await employeesService.addAsset(req.params.id, req.body);
    return res.json({ success: true, message: 'Asset assigned successfully' });
  } catch (err) {
    return sendPlainError(res, err);
  }
}

// GET /:id/tds
export async function getEmployeeTds(req, res) {
  try {
    const data = await employeesService.getTds(req.params.id);
    return res.json({ success: true, data });
  } catch (err) {
    return sendPlainError(res, err);
  }
}

// POST /:id/tds  (HR)
export async function upsertEmployeeTds(req, res) {
  try {
    await employeesService.saveTds(req.params.id, req.body);
    return res.json({ success: true, message: 'TDS declarations updated' });
  } catch (err) {
    return sendPlainError(res, err);
  }
}

// GET /:id/fnf
export async function getEmployeeFnf(req, res) {
  try {
    const data = await employeesService.getFnf(req.params.id);
    return res.json({ success: true, data });
  } catch (err) {
    return sendPlainError(res, err);
  }
}

// POST /:id/fnf  (HR)
export async function upsertEmployeeFnf(req, res) {
  try {
    await employeesService.saveFnf(req.params.id, req.body);
    return res.json({ success: true, message: 'F&F settlement updated' });
  } catch (err) {
    return sendPlainError(res, err);
  }
}
