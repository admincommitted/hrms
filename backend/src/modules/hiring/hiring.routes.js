// /api/hr/hiring – jobs, candidates on a stage board, interviews with feedback, offers.
import express from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import * as hiringController from './hiring.controller.js';

const router = express.Router();

router.use(authenticate);

router.get('/meta', hiringController.meta);
router.get('/jobs', hiringController.listJobs);
router.post('/jobs', hiringController.createJob);
router.put('/jobs/:id', hiringController.updateJob);
router.delete('/jobs/:id', hiringController.deleteJob);

router.get('/candidates', hiringController.listCandidates);
router.post('/candidates', hiringController.createCandidate);
router.get('/candidates/:id', hiringController.getCandidate);
router.put('/candidates/:id', hiringController.updateCandidate);
router.delete('/candidates/:id', hiringController.deleteCandidate);
router.post('/candidates/:id/move', hiringController.moveCandidate);
router.put('/candidates/:id/offer', hiringController.saveOffer);
router.put('/candidates/:id/hired', hiringController.markHired);
router.post('/candidates/:id/interviews', hiringController.addInterview);

router.get('/interviews/upcoming', hiringController.upcoming);
router.get('/my-interviews', hiringController.myInterviews);
router.put('/interviews/:iid', hiringController.updateInterview);
router.delete('/interviews/:iid', hiringController.deleteInterview);

export default router;
