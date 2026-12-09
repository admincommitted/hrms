// /api/hr/performance – goals with check-ins, review cycles, self / manager / peer reviews, 9-box.
import express from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import * as performanceController from './performance.controller.js';

const router = express.Router();

router.use(authenticate);

router.get('/goals', performanceController.listGoals);
router.post('/goals', performanceController.createGoal);
router.put('/goals/:id', performanceController.updateGoal);
router.delete('/goals/:id', performanceController.deleteGoal);
router.get('/goals/:id/checkins', performanceController.listCheckins);
router.post('/goals/:id/checkins', performanceController.addCheckin);

router.get('/cycles', performanceController.listCycles);
router.post('/cycles', performanceController.createCycle);
router.patch('/cycles/:id', performanceController.updateCycle);
router.delete('/cycles/:id', performanceController.deleteCycle);
router.get('/cycles/:id/reviews', performanceController.cycleReviews);

router.get('/mine', performanceController.mine);
router.get('/reviews/:id', performanceController.getReview);
router.put('/reviews/:id/self', performanceController.saveSelf);
router.put('/reviews/:id/manager', performanceController.saveManager);
router.post('/reviews/:id/peers', performanceController.askPeers);
router.put('/reviews/:id/finalise', performanceController.finalise);
router.put('/reviews/:id/reopen', performanceController.reopen);
router.put('/feedback/:fid', performanceController.saveFeedback);

export default router;
