// HTTP handlers of /api/hr/hiring (jobs, candidates, interviews, offers). HR only, except interviewers giving
// feedback. repo.handle answers { success, data } and turns the service's 400/403/404 errors into their status.
import { repo } from '../../utils/index.js';
import * as hiringService from './hiring.service.js';

const { handle, isHr, hrOnly, userId, myEmpId } = repo;

const actorOf = (req) => ({
  isHr: isHr(req.user), empId: myEmpId(req), userId: userId(req), name: String(req.user?.fullName || req.user?.username || 'HR').slice(0, 60),
});

// GET /meta   stages and sources
export const meta = handle('hiring.meta', async () => hiringService.meta());

// ── Jobs ────────────────────────────────────────────────────────────────────
// GET /jobs
export const listJobs = handle('hiring.listJobs', async (req) => {
  hrOnly(req);
  return hiringService.listJobs();
});

// POST /jobs
export const createJob = handle('hiring.createJob', async (req, res) => {
  hrOnly(req);
  const out = await hiringService.createJob(req.body || {}, userId(req));
  res.status(201);
  return out;
});

// PUT /jobs/:id
export const updateJob = handle('hiring.updateJob', async (req) => {
  hrOnly(req);
  return hiringService.updateJob(req.params.id, req.body || {});
});

// DELETE /jobs/:id   (no candidates)
export const deleteJob = handle('hiring.deleteJob', async (req) => {
  hrOnly(req);
  return hiringService.deleteJob(req.params.id);
});

// ── Candidates ──────────────────────────────────────────────────────────────
// GET /candidates?job_id=
export const listCandidates = handle('hiring.listCandidates', async (req) => {
  hrOnly(req);
  return hiringService.listCandidates(req.query.job_id);
});

// GET /candidates/:id
export const getCandidate = handle('hiring.getCandidate', async (req) => {
  hrOnly(req);
  return hiringService.getCandidate(req.params.id);
});

// POST /candidates
export const createCandidate = handle('hiring.createCandidate', async (req, res) => {
  hrOnly(req);
  const out = await hiringService.createCandidate(req.body || {}, actorOf(req));
  res.status(201);
  return out;
});

// PUT /candidates/:id
export const updateCandidate = handle('hiring.updateCandidate', async (req) => {
  hrOnly(req);
  return hiringService.updateCandidate(req.params.id, req.body || {});
});

// DELETE /candidates/:id
export const deleteCandidate = handle('hiring.deleteCandidate', async (req) => {
  hrOnly(req);
  return hiringService.deleteCandidate(req.params.id);
});

// POST /candidates/:id/move   { stage, reason }
export const moveCandidate = handle('hiring.move', async (req) => {
  hrOnly(req);
  return hiringService.moveCandidate(req.params.id, req.body, actorOf(req));
});

// PUT /candidates/:id/offer   { offer_ctc, joining_date, offer_status }
export const saveOffer = handle('hiring.offer', async (req) => {
  hrOnly(req);
  return hiringService.saveOffer(req.params.id, req.body || {}, actorOf(req));
});

// PUT /candidates/:id/hired   { emp_id }
export const markHired = handle('hiring.markHired', async (req) => {
  hrOnly(req);
  return hiringService.markHired(req.params.id, req.body?.emp_id);
});

// ── Interviews ──────────────────────────────────────────────────────────────
// POST /candidates/:id/interviews
export const addInterview = handle('hiring.addInterview', async (req, res) => {
  hrOnly(req);
  const out = await hiringService.addInterview(req.params.id, req.body || {}, actorOf(req));
  res.status(201);
  return out;
});

// PUT /interviews/:iid   (HR or the interviewer)
export const updateInterview = handle('hiring.updateInterview', async (req) =>
  hiringService.updateInterview(req.params.iid, req.body || {}, actorOf(req)));

// DELETE /interviews/:iid
export const deleteInterview = handle('hiring.deleteInterview', async (req) => {
  hrOnly(req);
  return hiringService.deleteInterview(req.params.iid);
});

// GET /my-interviews   interviews where I am the interviewer
export const myInterviews = handle('hiring.myInterviews', async (req) => hiringService.myInterviews(myEmpId(req)));

// GET /interviews/upcoming
export const upcoming = handle('hiring.upcoming', async (req) => {
  hrOnly(req);
  return hiringService.upcoming();
});
