/**
 * @file attendance.routes.js
 * @description Express router for all attendance-related endpoints.
 *              Covers daily view, monthly grid, raw biometric punches,
 *              regularization workflow, summary stats, and reports.
 */

const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendance.controller');

// ---------------------------------------------------------------------------
// Middleware placeholders – replace with your actual auth/role middlewares
// ---------------------------------------------------------------------------
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Convenience role guards
const hrOnly    = [authenticate, authorize('HR', 'ADMIN')];
const anyUser   = [authenticate];

// ---------------------------------------------------------------------------
// ── DASHBOARD ───────────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * GET /attendance/today
 * @desc  Today's real-time attendance stats (header dashboard cards).
 *        Returns: total employees, present, absent, late-comers, on-leave.
 * @access HR / Admin
 */
router.get('/today', hrOnly, attendanceController.getTodayDashboard);

// ---------------------------------------------------------------------------
// ── DAILY ATTENDANCE ────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * GET /attendance/daily
 * @desc  HR view – paginated daily attendance list with emp & dept details.
 * @query {string} date       - YYYY-MM-DD (defaults to today)
 * @query {number} deptId     - filter by department (optional)
 * @query {string} status     - P | A | LT | MISSING | LEAVE (optional)
 * @query {number} page       - page number (default 1)
 * @query {number} limit      - rows per page (default 50)
 * @access HR / Admin
 */
router.get('/daily', hrOnly, attendanceController.getDailyAttendance);

/**
 * GET /attendance/daily/:empId
 * @desc  Monthly attendance record for a single employee.
 * @param {number} empId
 * @query {number} month - 1–12 (defaults to current month)
 * @query {number} year  - YYYY  (defaults to current year)
 * @access Any authenticated user (employees see their own; HR sees all)
 */
router.get('/daily/:empId', anyUser, attendanceController.getEmployeeDailyAttendance);

// ---------------------------------------------------------------------------
// ── MONTHLY GRID ────────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * GET /attendance/monthly-matrix
 * @desc  Returns monthly attendance records for all employees.
 * @query {number} month - 1-12
 * @query {number} year  - YYYY
 * @access HR / Admin
 */
router.get('/monthly-matrix', hrOnly, attendanceController.getMonthlyMatrix);


/**
 * GET /attendance/monthly/:empId
 * @desc  Full month attendance grid – every calendar day with status/punches.
 *        Used for the employee's monthly attendance calendar UI.
 * @param {number} empId
 * @query {number} month - 1–12
 * @query {number} year  - YYYY
 * @access Any authenticated user
 */
router.get('/monthly/:empId', anyUser, attendanceController.getMonthlyAttendance);

// ---------------------------------------------------------------------------
// ── SUMMARY STATS ───────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * GET /attendance/summary
 * @desc  Monthly summary – P / A / LT / MISSING / Leave counts, grouped by dept.
 * @query {number} month  - 1–12 (defaults to current month)
 * @query {number} year   - YYYY  (defaults to current year)
 * @query {number} deptId - optional dept filter
 * @query {number} empId  - optional single-employee summary
 * @access HR / Admin
 */
router.get('/summary', hrOnly, attendanceController.getSummary);

// ---------------------------------------------------------------------------
// ── PUNCH ENTRIES ───────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * POST /attendance/punch
 * @desc  Manual punch entry by HR (correction / walk-in register).
 * @body  { empId, punchTime, punchType: "IN"|"OUT", remarks, date }
 * @access HR / Admin
 */
router.post('/punch', hrOnly, attendanceController.manualPunch);

/**
 * POST /attendance/raw-punch
 * @desc  Biometric device sync endpoint. Device POSTs punch events here.
 *        Inserts into att_raw_punches, then triggers auto-processing
 *        to populate/update att_daily (IN/OUT, worked mins, OT, status).
 * @body  { deviceId, empCode, punchTime, punchType? }
 *        punchType is optional – inferred from punch order when absent.
 * @access Public (device API key validated inside controller)
 */
router.post('/raw-punch', attendanceController.processRawPunch);

// ---------------------------------------------------------------------------
// ── REGULARIZATION ──────────────────────────────────────────────────────────
// NOTE: '/regularization/my' MUST be declared BEFORE '/regularization/:id'
//       to prevent Express matching "my" as an :id param.
// ---------------------------------------------------------------------------

/**
 * GET /attendance/regularization/my
 * @desc  Logged-in employee's own regularization requests with status.
 * @query {number} month - optional filter
 * @query {number} year  - optional filter
 * @access Any authenticated user
 */
router.get('/regularization/my', anyUser, attendanceController.getMyRegularizations);

/**
 * GET /attendance/regularization
 * @desc  HR view – all pending / processed regularization requests.
 * @query {string} status  - PENDING | APPROVED | REJECTED (default PENDING)
 * @query {number} deptId  - optional dept filter
 * @query {number} empId   - optional employee filter
 * @query {number} page    - default 1
 * @query {number} limit   - default 20
 * @access HR / Admin
 */
router.get('/regularization', hrOnly, attendanceController.getRegularizations);

/**
 * POST /attendance/regularization
 * @desc  Employee submits a regularization request for a missed/wrong punch.
 * @body  { date, requestedIn, requestedOut, reason }
 * @access Any authenticated user
 */
router.post('/regularization', anyUser, attendanceController.submitRegularization);

/**
 * PUT /attendance/regularization/:id
 * @desc  HR approves or rejects a regularization request.
 *        On approval, updates att_daily row for the concerned date.
 * @param {number} id - regularization request ID
 * @body  { action: "APPROVE"|"REJECT", remarks }
 * @access HR / Admin
 */
router.put('/regularization/:id', hrOnly, attendanceController.approveRegularization);

// ---------------------------------------------------------------------------
// ── REPORTS ─────────────────────────────────────────────────────────────────
// ---------------------------------------------------------------------------

/**
 * GET /attendance/report
 * @desc  Detailed attendance report with date-range and dept filters.
 *        Supports CSV export via ?format=csv.
 * @query {string} fromDate - YYYY-MM-DD (required)
 * @query {string} toDate   - YYYY-MM-DD (required)
 * @query {number} deptId   - optional
 * @query {number} empId    - optional (single employee report)
 * @query {string} status   - optional status filter
 * @query {string} format   - json (default) | csv
 * @access HR / Admin
 */
router.get('/report', hrOnly, attendanceController.getAttendanceReport);

module.exports = router;
