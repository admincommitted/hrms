// /api/ess – employee self-service. Every route needs a signed-in user; the employee sees only their own data.
import express from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import * as essController from './ess.controller.js';

const router = express.Router();

// dashboard
router.get('/dashboard', authenticate, essController.getDashboard);

// profile
router.get('/profile', authenticate, essController.getProfile);
router.put('/profile', authenticate, essController.requestProfileUpdate);

// payslips
router.get('/payslip/:month/:year', authenticate, essController.getPayslip);
router.get('/payslips', authenticate, essController.getPayslipHistory);

// attendance
router.get('/attendance', authenticate, essController.getAttendance);
router.post('/punch', authenticate, essController.webPunch);

// leave
router.get('/leave-balance', authenticate, essController.getLeaveBalance);
router.post('/leave', authenticate, essController.applyLeave);

// announcements
router.get('/announcements', authenticate, essController.getAnnouncements);

// grievances
router.post('/grievance', authenticate, essController.raiseGrievance);
router.get('/grievances', authenticate, essController.getMyGrievances);

// notifications
router.get('/notifications', authenticate, essController.getNotifications);
router.put('/notifications/read', authenticate, essController.markNotificationsRead);

// letters, advances, appraisals, team
router.get('/letters', authenticate, essController.getLetters);
router.get('/advances', authenticate, essController.getAdvances);
router.get('/appraisals', authenticate, essController.getAppraisals);
router.get('/team', authenticate, essController.getTeam);

export default router;
