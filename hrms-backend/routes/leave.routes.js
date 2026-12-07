/**
 * Leave Management Routes
 * Base path: /api/leave
 */

const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leave.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// ── Leave Balance ─────────────────────────────────────────────────────────────
// GET /api/leave/balance/:empId  – balance for a specific employee
router.get('/balance/:empId', authenticate, leaveController.getEmployeeBalance);

// GET /api/leave/balance  – all employees' balances (HR only)
router.get('/balance', authenticate, authorize(['HR', 'Admin']), leaveController.getAllBalances);

// ── Leave Requests ────────────────────────────────────────────────────────────
// GET /api/leave/requests  – all requests with optional filters (HR/Manager)
router.get('/requests', authenticate, authorize(['HR', 'Admin', 'Manager']), leaveController.getAllRequests);

// GET /api/leave/requests/my  – employee's own requests
router.get('/requests/my', authenticate, leaveController.getMyRequests);

// POST /api/leave/requests  – apply for leave
router.post('/requests', authenticate, leaveController.applyLeave);

// PUT /api/leave/requests/:id/approve  – approve a leave request
router.put('/requests/:id/approve', authenticate, authorize(['HR', 'Admin', 'Manager']), leaveController.approveLeave);

// PUT /api/leave/requests/:id/reject  – reject a leave request
router.put('/requests/:id/reject', authenticate, authorize(['HR', 'Admin', 'Manager']), leaveController.rejectLeave);

// PUT /api/leave/requests/:id/cancel  – cancel own pending request
router.put('/requests/:id/cancel', authenticate, leaveController.cancelLeave);

// ── Calendar ──────────────────────────────────────────────────────────────────
// GET /api/leave/calendar/:month/:year  – who is on leave in a given month
router.get('/calendar/:month/:year', authenticate, leaveController.getLeaveCalendar);

// ── Entitlement ───────────────────────────────────────────────────────────────
// GET /api/leave/entitlement  – leave entitlement master
router.get('/entitlement', authenticate, leaveController.getEntitlement);

// ── Credit ────────────────────────────────────────────────────────────────────
// POST /api/leave/credit  – credit annual leave (HR action)
router.post('/credit', authenticate, authorize(['HR', 'Admin']), leaveController.creditLeave);

module.exports = router;
