// /api/overtime: OT requests, approval / rejection, report.
import express from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import * as overtimeController from './overtime.controller.js';

const router = express.Router();

router.get('/', authenticate, authorize(['HR', 'Admin', 'Manager']), overtimeController.listAllOT);
router.get('/my', authenticate, overtimeController.getMyOT);
router.get('/report', authenticate, authorize(['HR', 'Admin', 'Finance', 'Manager']), overtimeController.getOTReport);
router.post('/', authenticate, overtimeController.requestOT);
router.put('/:id/approve', authenticate, authorize(['HR', 'Admin', 'Manager']), overtimeController.approveOT);
router.put('/:id/reject', authenticate, authorize(['HR', 'Admin', 'Manager']), overtimeController.rejectOT);

export default router;
