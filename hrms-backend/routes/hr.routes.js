/**
 * HR Helpdesk Routes
 * Base path: /api/hr/helpdesk
 *
 * GET  /api/hr/helpdesk        – list all tickets (HR view, supports ?status, ?priority, ?category, ?emp_id)
 * POST /api/hr/helpdesk        – raise a new ticket
 * GET  /api/hr/helpdesk/:id    – single ticket details (with assignee & replier names)
 * PUT  /api/hr/helpdesk/:id    – update ticket (reply, change status, assign)
 */

const express    = require('express');
const router     = express.Router();
const hrCtrl     = require('../controllers/hr.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// ── List all tickets (HR/Admin only) ─────────────────────────────────────────
router.get(
  '/',
  authenticate,
  authorize(['HR', 'Admin']),
  hrCtrl.getHelpdeskTickets
);

// ── Raise a new ticket (any authenticated user) ───────────────────────────────
router.post(
  '/',
  authenticate,
  hrCtrl.createTicket
);

// ── Single ticket details ─────────────────────────────────────────────────────
router.get(
  '/:id',
  authenticate,
  hrCtrl.getHelpdeskTicketById
);

// ── Update ticket — reply / change status / assign (HR/Admin only) ────────────
router.put(
  '/:id',
  authenticate,
  authorize(['HR', 'Admin']),
  hrCtrl.updateTicket
);

module.exports = router;
