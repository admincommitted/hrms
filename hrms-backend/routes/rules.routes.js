'use strict';
// Workflow rules & HR alerts — /api/hr/rules (see controllers/rules.controller.js)
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const c = require('../controllers/rules.controller');

router.use(authenticate);
router.get('/meta',              c.meta);
router.get('/log',               c.getLog);
router.get('/alerts',            c.listAlerts);
router.post('/alerts/read-all',  c.readAll);
router.patch('/alerts/:id',      c.readAlert);
router.get('/',                  c.list);
router.post('/',                 c.create);
router.put('/:id',               c.update);
router.delete('/:id',            c.remove);
router.post('/:id/preview',      c.preview);
router.post('/:id/run',          c.runNow);

module.exports = router;
