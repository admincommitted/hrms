// HTTP handlers of /api/hr/timesheets (projects, weekly hours, approvals). repo.handle answers { success, data } and
// turns the service's 400/403/404 errors into their status.
import { repo } from '../../utils/index.js';
import * as timesheetsService from './timesheets.service.js';

const { handle, isHr, hrOnly, userId, myEmpId } = repo;

const actorOf = (req) => ({
  isHr: isHr(req.user), empId: myEmpId(req), userId: userId(req), name: String(req.user?.fullName || req.user?.username || 'HR').slice(0, 60),
});

// GET /projects   (HR: all with hours; others: active)
export const listProjects = handle('ts.projects', async (req) => timesheetsService.listProjects(isHr(req.user)));

// POST /projects   (HR)
export const createProject = handle('ts.saveProject', async (req, res) => {
  hrOnly(req);
  const out = await timesheetsService.createProject(req.body || {}, userId(req));
  res.status(201);
  return out;
});

// PUT /projects/:id   (HR)
export const updateProject = handle('ts.saveProject', async (req) => {
  hrOnly(req);
  return timesheetsService.updateProject(req.params.id, req.body || {});
});

// GET /week?emp_id=&week=YYYY-MM-DD(Monday)   (self or HR)
export const getWeek = handle('ts.getWeek', async (req) =>
  timesheetsService.getWeek({ empId: req.query.emp_id, week: req.query.week }, actorOf(req)));

// PUT /week   save draft (self or HR)
export const saveWeek = handle('ts.saveWeek', async (req) => timesheetsService.saveWeek(req.body || {}, actorOf(req)));

// POST /week/submit   { emp_id, week }   (self or HR)
export const submitWeek = handle('ts.submit', async (req) => timesheetsService.submitWeek(req.body || {}, actorOf(req)));

// GET /approvals?status=SUBMITTED   (HR)
export const listApprovals = handle('ts.approvals', async (req) => {
  hrOnly(req);
  return timesheetsService.listApprovals(req.query.status);
});

// POST /approvals/:id   (HR) { decision: APPROVED | REJECTED, comment }
export const decide = handle('ts.decide', async (req) => {
  hrOnly(req);
  return timesheetsService.decide(req.params.id, req.body, actorOf(req));
});

// GET /summary?from=&to=   (HR)
export const summary = handle('ts.summary', async (req) => {
  hrOnly(req);
  return timesheetsService.summary(req.query.from, req.query.to);
});
