// /api/hr/reports: CSV exports. No login check of its own (as before).
import express from 'express';
import { exportReport } from './reports.controller.js';

const router = express.Router();

// GET /api/hr/reports/export?reportType=Salary+Register
router.get('/export', exportReport);

export default router;
