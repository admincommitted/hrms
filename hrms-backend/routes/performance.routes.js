'use strict';
// Performance — /api/hr/performance (see controllers/performance.controller.js)
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const c = require('../controllers/performance.controller');

router.use(authenticate);

router.get('/goals',                 c.listGoals);
router.post('/goals',                c.createGoal);
router.put('/goals/:id',             c.updateGoal);
router.delete('/goals/:id',          c.deleteGoal);
router.get('/goals/:id/checkins',    c.listCheckins);
router.post('/goals/:id/checkins',   c.addCheckin);

router.get('/cycles',                c.listCycles);
router.post('/cycles',               c.createCycle);
router.patch('/cycles/:id',          c.updateCycle);
router.delete('/cycles/:id',         c.deleteCycle);
router.get('/cycles/:id/reviews',    c.cycleReviews);

router.get('/mine',                  c.mine);
router.get('/reviews/:id',           c.getReview);
router.put('/reviews/:id/self',      c.saveSelf);
router.put('/reviews/:id/manager',   c.saveManager);
router.post('/reviews/:id/peers',    c.askPeers);
router.put('/reviews/:id/finalise',  c.finalise);
router.put('/reviews/:id/reopen',    c.reopen);
router.put('/feedback/:fid',         c.saveFeedback);

module.exports = router;
