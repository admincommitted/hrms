/**
 * Overtime (OT) Routes
 * Base path: /api/overtime
 */

const express = require('express');
const router = express.Router();
const overtimeController = require('../controllers/overtime.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// GET /api/overtime  – list all OT requests (HR/Manager)
router.get('/', authenticate, authorize(['HR', 'Admin', 'Manager']), overtimeController.listAllOT);

// GET /api/overtime/my  – employee's own OT records
router.get('/my', authenticate, overtimeController.getMyOT);

// GET /api/overtime/report  – OT report with amounts
router.get('/report', authenticate, authorize(['HR', 'Admin', 'Finance', 'Manager']), overtimeController.getOTReport);

// POST /api/overtime  – request OT approval
router.post('/', authenticate, overtimeController.requestOT);

// PUT /api/overtime/:id/approve  – approve OT
router.put('/:id/approve', authenticate, authorize(['HR', 'Admin', 'Manager']), overtimeController.approveOT);

// PUT /api/overtime/:id/reject  – reject OT
router.put('/:id/reject', authenticate, authorize(['HR', 'Admin', 'Manager']), overtimeController.rejectOT);

module.exports = router;
