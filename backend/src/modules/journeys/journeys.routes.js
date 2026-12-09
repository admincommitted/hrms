// /api/hr/journeys – onboarding & exit checklists (any signed-in user; HR-only actions check the role).
import express from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import * as journeysController from './journeys.controller.js';

const router = express.Router();

router.use(authenticate);

router.get('/templates', journeysController.listTemplates);
router.post('/templates', journeysController.createTemplate);
router.put('/templates/:tid', journeysController.updateTemplate);
router.delete('/templates/:tid', journeysController.deleteTemplate);

router.get('/mine', journeysController.myTasks);
router.patch('/tasks/:taskId', journeysController.updateTask);
router.delete('/tasks/:taskId', journeysController.deleteTask);

router.get('/', journeysController.listJourneys);
router.post('/', journeysController.startJourney);
router.get('/:id', journeysController.getJourney);
router.patch('/:id', journeysController.updateJourney);
router.delete('/:id', journeysController.deleteJourney);
router.post('/:id/tasks', journeysController.addTask);

export default router;
