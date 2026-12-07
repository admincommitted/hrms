'use strict';
// Shift roster — /api/hr/roster (see controllers/roster.controller.js)
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const c = require('../controllers/roster.controller');

router.use(authenticate);
router.get('/shifts', c.listShifts);
router.get('/',       c.list);
router.put('/',       c.save);
router.post('/copy',  c.copyWeek);

module.exports = router;
