// /api/hr/roster – shift roster.
import express from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import * as rosterController from './roster.controller.js';

const router = express.Router();

router.use(authenticate);
router.get('/shifts', rosterController.listShifts);
router.get('/', rosterController.list);
router.put('/', rosterController.save);
router.post('/copy', rosterController.copyWeek);

export default router;
