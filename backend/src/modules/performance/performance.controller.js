// HTTP handlers of /api/hr/performance (goals, review cycles, reviews, 360° feedback). repo.handle answers
// { success, data } and turns the service's 400/403/404 errors into their status.
import { repo } from '../../utils/index.js';
import * as performanceService from './performance.service.js';

const { handle, isHr, hrOnly, userId, myEmpId } = repo;

const actorOf = (req) => {
  const u = req.user || {};
  return { isHr: isHr(req.user), empId: myEmpId(req), userId: userId(req), name: String(u.fullName || u.username || '').slice(0, 120) };
};

// ── Goals ───────────────────────────────────────────────────────────────────
// GET /goals?level=&emp_id=
export const listGoals = handle('perf.listGoals', async (req) =>
  performanceService.listGoals({ level: req.query.level, empId: req.query.emp_id }, actorOf(req)));

// POST /goals   (HR, or an employee for themself)
export const createGoal = handle('perf.createGoal', async (req, res) => {
  const out = await performanceService.createGoal(req.body || {}, actorOf(req));
  res.status(201);
  return out;
});

// PUT /goals/:id
export const updateGoal = handle('perf.updateGoal', async (req) => performanceService.updateGoal(req.params.id, req.body || {}, actorOf(req)));

// DELETE /goals/:id
export const deleteGoal = handle('perf.deleteGoal', async (req) => performanceService.deleteGoal(req.params.id, actorOf(req)));

// POST /goals/:id/checkins   { value, note, status }
export const addCheckin = handle('perf.addCheckin', async (req, res) => {
  const out = await performanceService.addCheckin(req.params.id, req.body || {}, actorOf(req));
  res.status(201);
  return out;
});

// GET /goals/:id/checkins
export const listCheckins = handle('perf.listCheckins', async (req) => performanceService.listCheckins(req.params.id));

// ── Cycles (HR) ─────────────────────────────────────────────────────────────
// GET /cycles
export const listCycles = handle('perf.listCycles', async (req) => {
  hrOnly(req);
  return performanceService.listCycles();
});

// POST /cycles
export const createCycle = handle('perf.createCycle', async (req, res) => {
  hrOnly(req);
  const out = await performanceService.createCycle(req.body || {}, userId(req));
  res.status(201);
  return out;
});

// PATCH /cycles/:id
export const updateCycle = handle('perf.updateCycle', async (req) => {
  hrOnly(req);
  return performanceService.updateCycle(req.params.id, req.body || {});
});

// DELETE /cycles/:id
export const deleteCycle = handle('perf.deleteCycle', async (req) => {
  hrOnly(req);
  return performanceService.deleteCycle(req.params.id);
});

// GET /cycles/:id/reviews
export const cycleReviews = handle('perf.cycleReviews', async (req) => {
  hrOnly(req);
  return performanceService.cycleReviews(req.params.id);
});

// ── Reviews ─────────────────────────────────────────────────────────────────
// GET /reviews/:id
export const getReview = handle('perf.getReview', async (req) => performanceService.getReview(req.params.id, actorOf(req)));

// PUT /reviews/:id/self   (the employee)
export const saveSelf = handle('perf.saveSelf', async (req) => performanceService.saveSelf(req.params.id, req.body, actorOf(req)));

// PUT /reviews/:id/manager   (the manager or HR)
export const saveManager = handle('perf.saveManager', async (req) => performanceService.saveManager(req.params.id, req.body, actorOf(req)));

// POST /reviews/:id/peers   (HR or the manager) { emp_ids }
export const askPeers = handle('perf.askPeers', async (req) => performanceService.askPeers(req.params.id, req.body?.emp_ids, actorOf(req)));

// PUT /feedback/:fid   (the peer) { ratings, strengths, improve }
export const saveFeedback = handle('perf.saveFeedback', async (req) => performanceService.saveFeedback(req.params.fid, req.body, actorOf(req)));

// PUT /reviews/:id/finalise   (HR)
export const finalise = handle('perf.finalise', async (req) => {
  hrOnly(req);
  return performanceService.finalise(req.params.id, req.body || {});
});

// PUT /reviews/:id/reopen   (HR)
export const reopen = handle('perf.reopen', async (req) => {
  hrOnly(req);
  return performanceService.reopen(req.params.id);
});

// GET /mine   my reviews and feedback requests (employee portal)
export const mine = handle('perf.mine', async (req) => performanceService.mine(myEmpId(req)));
