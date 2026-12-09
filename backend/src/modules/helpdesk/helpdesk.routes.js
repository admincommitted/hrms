// /api/hr/helpdesk – HR helpdesk / ticketing.
//   GET  /      list all tickets (HR view, supports ?status, ?priority, ?category, ?emp_id)
//   POST /      raise a new ticket
//   GET  /:id   single ticket details (with assignee & replier names)
//   PUT  /:id   update ticket (reply, change status, assign)
import express from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import * as helpdeskController from './helpdesk.controller.js';

const router = express.Router();

// List all tickets (HR/Admin only)
router.get('/', authenticate, authorize(['HR', 'Admin']), helpdeskController.getHelpdeskTickets);

// Raise a new ticket (any authenticated user)
router.post('/', authenticate, helpdeskController.createTicket);

// Single ticket details
router.get('/:id', authenticate, helpdeskController.getHelpdeskTicketById);

// Update ticket — reply / change status / assign (HR/Admin only)
router.put('/:id', authenticate, authorize(['HR', 'Admin']), helpdeskController.updateTicket);

export default router;
