/**
 * Employee Routes
 * Base path: /api/employees
 *
 * Auth strategy:
 *  - All routes require a valid JWT via `authenticate`.
 *  - HR/SUPERADMIN-only actions additionally use `authorize`.
 *  - Self-access endpoints (e.g. GET /:id) enforce ownership in the controller.
 */

'use strict';

const express = require('express');
const router  = express.Router();

const employeeController = require('../controllers/employee.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const photo = require('../controllers/photo.controller');

// ── Convenience alias – shorthand for HR + SUPERADMIN guard ───────────────────
const hrOrAdmin = authorize('HR', 'SUPERADMIN');

// =============================================================================
// STATIC / AGGREGATE ROUTES  (must be declared BEFORE /:id to avoid conflicts)
// =============================================================================

/**
 * GET /api/employees/stats/summary
 * HR dashboard counts: total, active, inactive, by department, etc.
 * Access: HR, SUPERADMIN
 */
router.get('/stats/summary',
    authenticate,
    hrOrAdmin,
    employeeController.getStatsSummary,
);

// =============================================================================
// EMPLOYEE CORE CRUD
// =============================================================================

/**
 * GET /api/employees
 * List all employees with optional filters & pagination.
 * Query params: dept_id, desig_id, status, search, page, limit
 * Access: HR, SUPERADMIN
 */
router.get('/',
    authenticate,
    hrOrAdmin,
    employeeController.getAllEmployees,
);

/**
 * POST /api/employees
 * Create a new employee record.
 * Access: HR, SUPERADMIN
 */
router.post('/',
    authenticate,
    hrOrAdmin,
    employeeController.createEmployee,
);

/**
 * GET /api/employees/:id
 * Get a single employee by emp_id.
 * Access: the employee themselves OR HR/SUPERADMIN (enforced in controller).
 */
router.get('/:id',
    authenticate,
    employeeController.getEmployeeById,
);

/**
 * PUT /api/employees/:id
 * Full update of an employee record.
 * Access: HR, SUPERADMIN
 */
router.put('/:id',
    authenticate,
    hrOrAdmin,
    employeeController.updateEmployee,
);

/**
 * PATCH /api/employees/:id/status
 * Activate or deactivate an employee (toggle is_active flag).
 * Body: { status: 'ACTIVE' | 'INACTIVE' }
 * Access: HR, SUPERADMIN
 */
router.patch('/:id/status',
    authenticate,
    hrOrAdmin,
    employeeController.updateEmployeeStatus,
);

// =============================================================================
// DOCUMENTS
// =============================================================================

/**
 * GET /api/employees/:id/documents
 * List all documents attached to an employee.
 * Access: self OR HR/SUPERADMIN (enforced in controller)
 */
router.get('/:id/documents',
    authenticate,
    employeeController.getEmployeeDocuments,
);

/**
 * POST /api/employees/:id/documents
 * Upload / attach a new document to an employee.
 * Body: { doc_type, doc_name, doc_url, expiry_date? }
 * Access: HR, SUPERADMIN
 */
router.post('/:id/documents',
    authenticate,
    hrOrAdmin,
    employeeController.uploadEmployeeDocument,
);

// =============================================================================
// SALARY STRUCTURE
// =============================================================================

/**
 * GET /api/employees/:id/salary-structure
 * Retrieve the current salary structure for an employee.
 * Access: self OR HR/SUPERADMIN (enforced in controller)
 */
router.get('/:id/salary-structure',
    authenticate,
    employeeController.getSalaryStructure,
);

/**
 * POST /api/employees/:id/salary-structure
 * Create or update the salary structure for an employee.
 * Body: { basic, hra, da, ta, other_allowances, pf_employee, pf_employer,
 *         esi_employee, esi_employer, professional_tax, effective_from }
 * Access: HR, SUPERADMIN
 */
router.post('/:id/salary-structure',
    authenticate,
    hrOrAdmin,
    employeeController.upsertSalaryStructure,
);

// =============================================================================
// BANK DETAILS
// =============================================================================

/**
 * GET /api/employees/:id/bank
 * Get bank account details for an employee.
 * Access: self OR HR/SUPERADMIN (enforced in controller)
 */
router.get('/:id/bank',
    authenticate,
    employeeController.getBankDetails,
);

/**
 * POST /api/employees/:id/bank
 * Add / update a bank account for an employee.
 * Body: { bank_name, branch_name, account_number, ifsc_code,
 *         account_type, is_primary }
 * Access: self OR HR/SUPERADMIN (enforced in controller)
 */
router.post('/:id/bank',
    authenticate,
    employeeController.addBankDetails,
);

// =============================================================================
// LOANS & ADVANCES
// =============================================================================

/**
 * GET /api/employees/:id/loans
 * Get loans and advances for an employee.
 * Access: self OR HR/SUPERADMIN (enforced in controller)
 */
router.get('/:id/loans',
    authenticate,
    employeeController.getEmployeeLoans,
);

/**
 * POST /api/employees/:id/loans
 * Add a new loan for an employee.
 * Access: HR, SUPERADMIN
 */
router.post('/:id/loans',
    authenticate,
    hrOrAdmin,
    employeeController.addEmployeeLoan,
);

// =============================================================================
// LEAVE BALANCE
// =============================================================================

/**
 * POST /api/employees/:id/leave-balance
 * Add / update leave balances for an employee for the current year.
 * Body: { cl, sl, el, ml }
 * Access: HR, SUPERADMIN
 */
router.post('/:id/leave-balance',
    authenticate,
    hrOrAdmin,
    employeeController.upsertLeaveBalance,
);

// =============================================================================
// ASSETS
// =============================================================================

/**
 * GET /api/employees/:id/assets
 */
router.get('/:id/assets',
    authenticate,
    employeeController.getEmployeeAssets,
);

/**
 * POST /api/employees/:id/assets
 */
router.post('/:id/assets',
    authenticate,
    hrOrAdmin,
    employeeController.addEmployeeAsset,
);

// =============================================================================
// TDS & DECLARATIONS
// =============================================================================

/**
 * GET /api/employees/:id/tds
 */
router.get('/:id/tds',
    authenticate,
    employeeController.getEmployeeTds,
);

/**
 * POST /api/employees/:id/tds
 */
router.post('/:id/tds',
    authenticate,
    hrOrAdmin,
    employeeController.upsertEmployeeTds,
);

// =============================================================================
// F&F SETTLEMENT
// =============================================================================

/**
 * GET /api/employees/:id/fnf
 */
router.get('/:id/fnf',
    authenticate,
    employeeController.getEmployeeFnf,
);

/**
 * POST /api/employees/:id/fnf
 */
router.post('/:id/fnf',
    authenticate,
    hrOrAdmin,
    employeeController.upsertEmployeeFnf,
);

// =============================================================================
// PROFILE: FAMILY & NOMINEES, KYC, JOB HISTORY
// Reads: self or HR. Writes: HR only (checked in the controller).
// =============================================================================
const profile = require('../controllers/employeeProfile.controller');

router.get('/:id/family',               authenticate, profile.getFamily);
router.put('/:id/family',               authenticate, profile.saveFamily);
router.put('/:id/nominees',             authenticate, profile.saveNominees);
router.get('/:id/kyc',                  authenticate, profile.getKyc);
router.put('/:id/kyc',                  authenticate, profile.saveKyc);
router.get('/:id/job-history',          authenticate, profile.getJobHistory);
router.post('/:id/job-history',         authenticate, profile.addJobHistory);
router.delete('/:id/job-history/:hid',  authenticate, profile.deleteJobHistory);

// Profile photo (self or HR). Body: { image: data URL }  — see photo.controller.js
router.put('/:id/photo',    authenticate, photo.setPhoto);
router.delete('/:id/photo', authenticate, photo.removePhoto);

module.exports = router;
