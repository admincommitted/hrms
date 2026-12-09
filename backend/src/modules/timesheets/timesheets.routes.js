// /api/hr/timesheets – project hours, weekly submit & approve.
import express from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import * as timesheetsController from './timesheets.controller.js';

const router = express.Router();

router.use(authenticate);
router.get('/projects', timesheetsController.listProjects);
router.post('/projects', timesheetsController.createProject);
router.put('/projects/:id', timesheetsController.updateProject);
router.get('/week', timesheetsController.getWeek);
router.put('/week', timesheetsController.saveWeek);
router.post('/week/submit', timesheetsController.submitWeek);
router.get('/approvals', timesheetsController.listApprovals);
router.post('/approvals/:id', timesheetsController.decide);
router.get('/summary', timesheetsController.summary);

export default router;
