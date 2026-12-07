/**
 * Master Data Routes
 * Base path: /api/masters
 */

const express = require('express');
const router = express.Router();
const mastersController = require('../controllers/masters.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const hrAdmin = ['HR', 'Admin'];

// ── Departments ───────────────────────────────────────────────────────────────
router.get('/departments', authenticate, mastersController.getDepartments);
router.post('/departments', authenticate, authorize(hrAdmin), mastersController.createDepartment);
router.put('/departments/:id', authenticate, authorize(hrAdmin), mastersController.updateDepartment);

// ── Designations ──────────────────────────────────────────────────────────────
router.get('/designations', authenticate, mastersController.getDesignations);
router.post('/designations', authenticate, authorize(hrAdmin), mastersController.createDesignation);
router.put('/designations/:id', authenticate, authorize(hrAdmin), mastersController.updateDesignation);

// ── Shifts ────────────────────────────────────────────────────────────────────
router.get('/shifts', authenticate, mastersController.getShifts);
router.post('/shifts', authenticate, authorize(hrAdmin), mastersController.createShift);
router.put('/shifts/:id', authenticate, authorize(hrAdmin), mastersController.updateShift);

// ── Leave Types ───────────────────────────────────────────────────────────────
router.get('/leave-types', authenticate, mastersController.getLeaveTypes);
router.post('/leave-types', authenticate, authorize(hrAdmin), mastersController.createLeaveType);
router.put('/leave-types/:id', authenticate, authorize(hrAdmin), mastersController.updateLeaveType);

// ── Holidays ──────────────────────────────────────────────────────────────────
router.get('/holidays', authenticate, mastersController.getHolidays);
router.post('/holidays', authenticate, authorize(hrAdmin), mastersController.createHoliday);
router.put('/holidays/:id', authenticate, authorize(hrAdmin), mastersController.updateHoliday);

// ── Pay Components ────────────────────────────────────────────────────────────
router.get('/pay-components', authenticate, mastersController.getPayComponents);
router.post('/pay-components', authenticate, authorize(hrAdmin), mastersController.createPayComponent);
router.put('/pay-components/:id', authenticate, authorize(hrAdmin), mastersController.updatePayComponent);

// 🏢 Company Profile
router.get('/company-profile', authenticate, mastersController.getCompanyProfile);

// App Settings (Payslip, Biometrics, Statutory, etc.)
router.get('/app-settings', authenticate, mastersController.getAppSettings);
router.put('/app-settings', authenticate, authorize(hrAdmin), mastersController.updateAppSettings);

// Tax Slabs
router.get('/tax-slabs', authenticate, mastersController.getTaxSlabs);

// Branches
router.get('/branches', authenticate, mastersController.getBranches);
router.post('/branches', authenticate, authorize(hrAdmin), mastersController.createBranch);

module.exports = router;
