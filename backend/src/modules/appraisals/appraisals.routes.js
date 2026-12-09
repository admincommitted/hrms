// /api/hr/appraisals – appraisal list, edits and publishing.
import express from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import * as appraisalsController from './appraisals.controller.js';

const router = express.Router();

// HR only — these routes had no login check before
router.use(authenticate, authorize('HR', 'SUPERADMIN'));

router.get('/', appraisalsController.getAllAppraisals);
router.post('/publish', appraisalsController.publishAppraisals);
router.put('/:id', appraisalsController.updateAppraisal);

export default router;
