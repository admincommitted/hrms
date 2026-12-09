// /api/hr/automations – birthday wishes and confirmation letters: switches and manual runs.
import express from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import * as automationsController from './automations.controller.js';

const router = express.Router();

// HR only — these routes had no login check before
router.use(authenticate, authorize('HR', 'SUPERADMIN'));

router.get('/', automationsController.getSettings);
router.post('/', automationsController.saveSettings);
router.post('/run-birthdays', automationsController.runBirthdays);
router.post('/run-confirmations', automationsController.runConfirmations);

export default router;
