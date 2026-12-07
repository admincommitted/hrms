'use strict';
// Onboarding & exit checklists — /api/hr/journeys (see controllers/journeys.controller.js)
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const c = require('../controllers/journeys.controller');

router.use(authenticate);

router.get('/templates',          c.listTemplates);
router.post('/templates',         c.createTemplate);
router.put('/templates/:tid',     c.updateTemplate);
router.delete('/templates/:tid',  c.deleteTemplate);

router.get('/mine',               c.myTasks);
router.patch('/tasks/:taskId',    c.updateTask);
router.delete('/tasks/:taskId',   c.deleteTask);

router.get('/',                   c.listJourneys);
router.post('/',                  c.startJourney);
router.get('/:id',                c.getJourney);
router.patch('/:id',              c.updateJourney);
router.delete('/:id',             c.deleteJourney);
router.post('/:id/tasks',         c.addTask);

module.exports = router;
