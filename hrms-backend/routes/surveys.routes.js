'use strict';
// Pulse surveys & eNPS — /api/hr/surveys (see controllers/surveys.controller.js)
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const c = require('../controllers/surveys.controller');

router.use(authenticate);
router.get('/',               c.list);
router.post('/',              c.create);
router.get('/:id',            c.getOne);
router.put('/:id',            c.update);
router.delete('/:id',         c.remove);
router.post('/:id/respond',   c.respond);
router.get('/:id/results',    c.results);

module.exports = router;
