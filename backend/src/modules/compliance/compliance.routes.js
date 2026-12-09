// /api/hr/compliance: TDS and leave encashment. These routes have no login check of their own (as before).
import express from 'express';
import * as complianceController from './compliance.controller.js';

const router = express.Router();

// ── TDS ──────────────────────────────────────────────────────────────────────
router.get('/tds', complianceController.getTDS);
router.post('/tds/recalculate', complianceController.recalculateTDS);

// ── Leave encashment ─────────────────────────────────────────────────────────
router.get('/leave-encashment', complianceController.getLeaveEncashment);
router.post('/leave-encashment/process', complianceController.processLeaveEncashment);

export default router;
