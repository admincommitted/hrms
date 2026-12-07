/**
 * Employee Self-Service (ESS) Routes
 * Base path: /api/ess
 * All routes require authentication; employee sees only their own data.
 */

const express = require('express');
const router = express.Router();
const essController = require('../controllers/ess.controller');
const { authenticate } = require('../middleware/auth.middleware');

// ── Dashboard ─────────────────────────────────────────────────────────────────
router.get('/dashboard', authenticate, essController.getDashboard);

// ── Profile ───────────────────────────────────────────────────────────────────
router.get('/profile', authenticate, essController.getProfile);
router.put('/profile', authenticate, essController.requestProfileUpdate);

// ── Payslips ──────────────────────────────────────────────────────────────────
router.get('/payslip/:month/:year', authenticate, essController.getPayslip);
router.get('/payslips', authenticate, essController.getPayslipHistory);

// ── Attendance ────────────────────────────────────────────────────────────────
router.get('/attendance', authenticate, essController.getAttendance);
router.post('/punch', authenticate, essController.webPunch);

// ── Leave ─────────────────────────────────────────────────────────────────────
router.get('/leave-balance', authenticate, essController.getLeaveBalance);
router.post('/leave', authenticate, essController.applyLeave);

// ── Announcements ─────────────────────────────────────────────────────────────
router.get('/announcements', authenticate, essController.getAnnouncements);

// ── Grievances ────────────────────────────────────────────────────────────────
router.post('/grievance', authenticate, essController.raiseGrievance);
router.get('/grievances', authenticate, essController.getMyGrievances);

// ── Notifications ─────────────────────────────────────────────────────────────
router.get('/notifications', authenticate, essController.getNotifications);
router.put('/notifications/read', authenticate, essController.markNotificationsRead);


// New Module Routes
router.get('/letters', authenticate, essController.getLetters);
router.get('/advances', authenticate, essController.getAdvances);
router.get('/appraisals', authenticate, essController.getAppraisals);
router.get('/team', authenticate, essController.getTeam);

module.exports = router;
