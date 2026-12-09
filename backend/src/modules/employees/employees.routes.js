// /api/employees (and the frontend alias /api/hr/employees).
// Every route needs a valid JWT (authenticate); HR / SUPERADMIN-only actions also use authorize. Self-access routes
// (an employee reading their own data) check ownership in the controller / service.
import express from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import * as employeeController from './employees.controller.js';
import * as profile from './profile.controller.js';
import * as photo from './photo.controller.js';

const router = express.Router();

const hrOrAdmin = authorize('HR', 'SUPERADMIN');

// static / aggregate routes first: they must come before /:id
router.get('/stats/summary', authenticate, hrOrAdmin, employeeController.getStatsSummary);

// employee core: list (dept_id, desig_id, status, search, page, limit), create, one employee (self or HR), update, status
router.get('/', authenticate, hrOrAdmin, employeeController.getAllEmployees);
router.post('/', authenticate, hrOrAdmin, employeeController.createEmployee);
router.get('/:id', authenticate, employeeController.getEmployeeById);
router.put('/:id', authenticate, hrOrAdmin, employeeController.updateEmployee);
router.patch('/:id/status', authenticate, hrOrAdmin, employeeController.updateEmployeeStatus);

// documents, salary structure, bank, loans: reads self or HR; writes HR (bank: self or HR)
router.get('/:id/documents', authenticate, employeeController.getEmployeeDocuments);
router.post('/:id/documents', authenticate, hrOrAdmin, employeeController.uploadEmployeeDocument);
router.get('/:id/salary-structure', authenticate, employeeController.getSalaryStructure);
router.post('/:id/salary-structure', authenticate, hrOrAdmin, employeeController.upsertSalaryStructure);
router.get('/:id/bank', authenticate, employeeController.getBankDetails);
router.post('/:id/bank', authenticate, employeeController.addBankDetails);
router.get('/:id/loans', authenticate, employeeController.getEmployeeLoans);
router.post('/:id/loans', authenticate, hrOrAdmin, employeeController.addEmployeeLoan);

// leave balance of the current year: { cl, sl, el, ml }
router.post('/:id/leave-balance', authenticate, hrOrAdmin, employeeController.upsertLeaveBalance);

// assets, TDS declarations, F&F settlement
router.get('/:id/assets', authenticate, employeeController.getEmployeeAssets);
router.post('/:id/assets', authenticate, hrOrAdmin, employeeController.addEmployeeAsset);
router.get('/:id/tds', authenticate, employeeController.getEmployeeTds);
router.post('/:id/tds', authenticate, hrOrAdmin, employeeController.upsertEmployeeTds);
router.get('/:id/fnf', authenticate, employeeController.getEmployeeFnf);
router.post('/:id/fnf', authenticate, hrOrAdmin, employeeController.upsertEmployeeFnf);

// profile: family & nominees, KYC, job history. Reads: self or HR. Writes: HR only (checked in the controller).
router.get('/:id/family', authenticate, profile.getFamily);
router.put('/:id/family', authenticate, profile.saveFamily);
router.put('/:id/nominees', authenticate, profile.saveNominees);
router.get('/:id/kyc', authenticate, profile.getKyc);
router.put('/:id/kyc', authenticate, profile.saveKyc);
router.get('/:id/job-history', authenticate, profile.getJobHistory);
router.post('/:id/job-history', authenticate, profile.addJobHistory);
router.delete('/:id/job-history/:hid', authenticate, profile.deleteJobHistory);

// profile photo (self or HR). Body: { image: data URL }
router.put('/:id/photo', authenticate, photo.setPhoto);
router.delete('/:id/photo', authenticate, photo.removePhoto);

export default router;
