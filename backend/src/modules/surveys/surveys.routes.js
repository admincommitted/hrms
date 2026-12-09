// /api/hr/surveys – pulse surveys & eNPS.
import express from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import * as surveysController from './surveys.controller.js';

const router = express.Router();

router.use(authenticate);
router.get('/', surveysController.list);
router.post('/', surveysController.create);
router.get('/:id', surveysController.getOne);
router.put('/:id', surveysController.update);
router.delete('/:id', surveysController.remove);
router.post('/:id/respond', surveysController.respond);
router.get('/:id/results', surveysController.results);

export default router;
