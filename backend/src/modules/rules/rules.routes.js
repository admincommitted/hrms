// /api/hr/rules – workflow rules & HR alerts (HR only). Loading this module starts the daily rules run
// (rules.service.js, not under NODE_ENV=test).
import express from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import * as rulesController from './rules.controller.js';

const router = express.Router();

router.use(authenticate);
router.get('/meta', rulesController.meta);
router.get('/log', rulesController.getLog);
router.get('/alerts', rulesController.listAlerts);
router.post('/alerts/read-all', rulesController.readAll);
router.patch('/alerts/:id', rulesController.readAlert);
router.get('/', rulesController.list);
router.post('/', rulesController.create);
router.put('/:id', rulesController.update);
router.delete('/:id', rulesController.remove);
router.post('/:id/preview', rulesController.preview);
router.post('/:id/run', rulesController.runNow);

export default router;
