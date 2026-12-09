// /api/hr – HR dashboard and misc: KPI cards, upcoming birthdays / confirmations, tickets, notices, claims, loans.
// Every route needs a signed-in user; notices check the HR role in the service.
import express from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import * as dashboardController from './dashboard.controller.js';

const router = express.Router();

router.get('/dashboard-stats', authenticate, dashboardController.getDashboardStats);
router.get('/upcoming-birthdays', authenticate, dashboardController.getUpcomingBirthdays);
router.get('/upcoming-confirmations', authenticate, dashboardController.getUpcomingConfirmations);

router.get('/tickets', authenticate, dashboardController.getTickets);
router.put('/tickets/:id/resolve', authenticate, dashboardController.resolveTicket);

// the same KPI cards under the paths the frontend uses
router.get('/dashboard', authenticate, dashboardController.getDashboardStats);
router.get('/dashboard/summary', authenticate, dashboardController.getDashboardStats);

router.post('/notices', authenticate, dashboardController.addNotice);
router.delete('/notices/:id', authenticate, dashboardController.deleteNotice);

router.get('/claims', authenticate, dashboardController.getClaims);
router.put('/claims/:id', authenticate, dashboardController.updateClaimStatus);
router.get('/loans', authenticate, dashboardController.getLoans);

export default router;
