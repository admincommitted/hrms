'use strict';
// Timesheets — /api/hr/timesheets (see controllers/timesheets.controller.js)
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const c = require('../controllers/timesheets.controller');

router.use(authenticate);
router.get('/projects',        c.listProjects);
router.post('/projects',       c.createProject);
router.put('/projects/:id',    c.updateProject);
router.get('/week',            c.getWeek);
router.put('/week',            c.saveWeek);
router.post('/week/submit',    c.submitWeek);
router.get('/approvals',       c.listApprovals);
router.post('/approvals/:id',  c.decide);
router.get('/summary',         c.summary);

module.exports = router;
