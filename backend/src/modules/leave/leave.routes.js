// /api/leave: balances, requests and their approval workflow, calendar, entitlement, credit.
import express from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import * as leaveController from './leave.controller.js';

const router = express.Router();

// ── Leave balance ────────────────────────────────────────────────────────────
router.get('/balance/:empId', authenticate, leaveController.getEmployeeBalance);
router.get('/balance', authenticate, authorize(['HR', 'Admin']), leaveController.getAllBalances);

// ── Leave requests ───────────────────────────────────────────────────────────
router.get('/requests', authenticate, authorize(['HR', 'Admin', 'Manager']), leaveController.getAllRequests);
router.get('/requests/my', authenticate, leaveController.getMyRequests);
router.post('/requests', authenticate, leaveController.applyLeave);
router.put('/requests/:id/approve', authenticate, authorize(['HR', 'Admin', 'Manager']), leaveController.approveLeave);
router.put('/requests/:id/reject', authenticate, authorize(['HR', 'Admin', 'Manager']), leaveController.rejectLeave);
router.put('/requests/:id/cancel', authenticate, leaveController.cancelLeave);

// ── Calendar: who is on leave in a month ─────────────────────────────────────
router.get('/calendar/:month/:year', authenticate, leaveController.getLeaveCalendar);

// ── Entitlement master ───────────────────────────────────────────────────────
router.get('/entitlement', authenticate, leaveController.getEntitlement);

// ── Credit annual leave (HR) ─────────────────────────────────────────────────
router.post('/credit', authenticate, authorize(['HR', 'Admin']), leaveController.creditLeave);

export default router;
