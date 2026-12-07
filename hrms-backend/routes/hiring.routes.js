'use strict';
// Hiring — /api/hr/hiring (see controllers/hiring.controller.js)
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const c = require('../controllers/hiring.controller');

router.use(authenticate);

router.get('/meta',                         c.meta);
router.get('/jobs',                         c.listJobs);
router.post('/jobs',                        c.createJob);
router.put('/jobs/:id',                     c.updateJob);
router.delete('/jobs/:id',                  c.deleteJob);

router.get('/candidates',                   c.listCandidates);
router.post('/candidates',                  c.createCandidate);
router.get('/candidates/:id',               c.getCandidate);
router.put('/candidates/:id',               c.updateCandidate);
router.delete('/candidates/:id',            c.deleteCandidate);
router.post('/candidates/:id/move',         c.moveCandidate);
router.put('/candidates/:id/offer',         c.saveOffer);
router.put('/candidates/:id/hired',         c.markHired);
router.post('/candidates/:id/interviews',   c.addInterview);

router.get('/interviews/upcoming',          c.upcoming);
router.get('/my-interviews',                c.myInterviews);
router.put('/interviews/:iid',              c.updateInterview);
router.delete('/interviews/:iid',           c.deleteInterview);

module.exports = router;
