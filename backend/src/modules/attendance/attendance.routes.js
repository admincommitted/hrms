// /api/attendance: daily view, monthly grid, raw biometric punches, regularization workflow, summary stats, reports.
import express from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import * as attendanceController from './attendance.controller.js';

const router = express.Router();

const hrOnly = [authenticate, authorize('HR', 'ADMIN')];
const anyUser = [authenticate];

// ── Dashboard ────────────────────────────────────────────────────────────────
router.get('/today', hrOnly, attendanceController.getTodayDashboard);

// ── Daily attendance ─────────────────────────────────────────────────────────
// ?date (YYYY-MM-DD, default today), deptId, status, page, limit
router.get('/daily', hrOnly, attendanceController.getDailyAttendance);
// one employee's month: ?month, year
router.get('/daily/:empId', anyUser, attendanceController.getEmployeeDailyAttendance);

// ── Monthly grid ─────────────────────────────────────────────────────────────
router.get('/monthly-matrix', hrOnly, attendanceController.getMonthlyMatrix);
router.get('/monthly/:empId', anyUser, attendanceController.getMonthlyAttendance);

// ── Summary stats ────────────────────────────────────────────────────────────
// ?month, year, deptId, empId
router.get('/summary', hrOnly, attendanceController.getSummary);

// ── Punch entries ────────────────────────────────────────────────────────────
// manual punch by HR: { empId, punchTime, punchType: IN | OUT, remarks, date }
router.post('/punch', hrOnly, attendanceController.manualPunch);
// biometric device sync: { deviceId, empCode, punchTime, punchType? } - no login, the device API key is checked inside
router.post('/raw-punch', attendanceController.processRawPunch);

// ── Regularization ───────────────────────────────────────────────────────────
// '/regularization/my' must come before '/regularization/:id', or "my" would match as an :id
router.get('/regularization/my', anyUser, attendanceController.getMyRegularizations);
// ?status (PENDING | APPROVED | REJECTED | ALL, default PENDING), deptId, empId, page, limit
router.get('/regularization', hrOnly, attendanceController.getRegularizations);
// { date, requestedIn, requestedOut, reason }
router.post('/regularization', anyUser, attendanceController.submitRegularization);
// { action: APPROVE | REJECT, remarks }
router.put('/regularization/:id', hrOnly, attendanceController.approveRegularization);

// ── Reports ──────────────────────────────────────────────────────────────────
// ?fromDate, toDate (required), deptId, empId, status, format (json | csv)
router.get('/report', hrOnly, attendanceController.getAttendanceReport);

export default router;
