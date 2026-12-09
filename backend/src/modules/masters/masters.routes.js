// /api/masters (and the frontend alias /api/hr-masters): reference data. Reads: any signed-in user; writes: HR / Admin.
import express from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import * as mastersController from './masters.controller.js';

const router = express.Router();

const hrAdmin = ['HR', 'Admin'];

// departments
router.get('/departments', authenticate, mastersController.getDepartments);
router.post('/departments', authenticate, authorize(hrAdmin), mastersController.createDepartment);
router.put('/departments/:id', authenticate, authorize(hrAdmin), mastersController.updateDepartment);

// designations
router.get('/designations', authenticate, mastersController.getDesignations);
router.post('/designations', authenticate, authorize(hrAdmin), mastersController.createDesignation);
router.put('/designations/:id', authenticate, authorize(hrAdmin), mastersController.updateDesignation);

// shifts
router.get('/shifts', authenticate, mastersController.getShifts);
router.post('/shifts', authenticate, authorize(hrAdmin), mastersController.createShift);
router.put('/shifts/:id', authenticate, authorize(hrAdmin), mastersController.updateShift);

// leave types
router.get('/leave-types', authenticate, mastersController.getLeaveTypes);
router.post('/leave-types', authenticate, authorize(hrAdmin), mastersController.createLeaveType);
router.put('/leave-types/:id', authenticate, authorize(hrAdmin), mastersController.updateLeaveType);

// holidays
router.get('/holidays', authenticate, mastersController.getHolidays);
router.post('/holidays', authenticate, authorize(hrAdmin), mastersController.createHoliday);
router.put('/holidays/:id', authenticate, authorize(hrAdmin), mastersController.updateHoliday);

// pay components
router.get('/pay-components', authenticate, mastersController.getPayComponents);
router.post('/pay-components', authenticate, authorize(hrAdmin), mastersController.createPayComponent);
router.put('/pay-components/:id', authenticate, authorize(hrAdmin), mastersController.updatePayComponent);

// company profile
router.get('/company-profile', authenticate, mastersController.getCompanyProfile);

// app settings (payslip, biometrics, statutory, policies)
router.get('/app-settings', authenticate, mastersController.getAppSettings);
router.put('/app-settings', authenticate, authorize(hrAdmin), mastersController.updateAppSettings);

// tax slabs
router.get('/tax-slabs', authenticate, mastersController.getTaxSlabs);

// branches
router.get('/branches', authenticate, mastersController.getBranches);
router.post('/branches', authenticate, authorize(hrAdmin), mastersController.createBranch);

export default router;
