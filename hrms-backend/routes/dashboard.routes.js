const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { getDashboardStats, getUpcomingBirthdays, getUpcomingConfirmations } = require('../controllers/dashboard.controller');

// GET /api/hr/dashboard-stats
router.get('/dashboard-stats',        authenticate, getDashboardStats);
// GET /api/hr/upcoming-birthdays
router.get('/upcoming-birthdays',     authenticate, getUpcomingBirthdays);
// GET /api/hr/upcoming-confirmations
router.get('/upcoming-confirmations', authenticate, getUpcomingConfirmations);

const { getTickets, resolveTicket } = require('../controllers/dashboard.controller');

// GET /api/hr/tickets
router.get('/tickets', authenticate, getTickets);
// PUT /api/hr/tickets/:id/resolve
router.put('/tickets/:id/resolve', authenticate, resolveTicket);

module.exports = router;

// GET /api/hr/dashboard
router.get('/dashboard', authenticate, getDashboardStats);
// GET /api/hr/dashboard/summary (mapping for frontend)
router.get('/dashboard/summary', authenticate, getDashboardStats);

const { addNotice, deleteNotice } = require('../controllers/dashboard.controller');
// POST /api/hr/notices
router.post('/notices', authenticate, addNotice);
// DELETE /api/hr/notices/:id
router.delete('/notices/:id', authenticate, deleteNotice);


const { getClaims, getLoans, updateClaimStatus } = require('../controllers/dashboard.controller');
// GET /api/hr/claims
router.get('/claims', authenticate, getClaims);
// PUT /api/hr/claims/:id
router.put('/claims/:id', authenticate, updateClaimStatus);
// GET /api/hr/loans
router.get('/loans', authenticate, getLoans);

