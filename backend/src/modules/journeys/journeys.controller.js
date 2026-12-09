// HTTP handlers of /api/hr/journeys (onboarding & exit checklists). repo.handle answers { success, data } and turns
// the service's 400/403/404/409 errors into their status.
import { repo } from '../../utils/index.js';
import * as journeysService from './journeys.service.js';

const { handle, isHr, hrOnly, userId, myEmpId } = repo;

const actorOf = (req) => ({ isHr: isHr(req.user), empId: myEmpId(req), userId: userId(req) });

// GET /templates?kind=
export const listTemplates = handle('journeys.listTemplates', async (req) => journeysService.listTemplates(req.query.kind));

// POST /templates   (HR)
export const createTemplate = handle('journeys.createTemplate', async (req) => {
  hrOnly(req);
  return journeysService.createTemplate(req.body || {}, userId(req));
});

// PUT /templates/:tid   (HR)
export const updateTemplate = handle('journeys.updateTemplate', async (req) => {
  hrOnly(req);
  return journeysService.updateTemplate(req.params.tid, req.body || {});
});

// DELETE /templates/:tid   (HR)
export const deleteTemplate = handle('journeys.deleteTemplate', async (req) => {
  hrOnly(req);
  return journeysService.deleteTemplate(req.params.tid);
});

// GET /?kind=ONBOARDING|EXIT&emp_id=   (HR)
export const listJourneys = handle('journeys.list', async (req) => {
  hrOnly(req);
  return journeysService.listJourneys({ kind: req.query.kind, empId: req.query.emp_id });
});

// POST /   (HR) start one from a template
export const startJourney = handle('journeys.start', async (req, res) => {
  hrOnly(req);
  const out = await journeysService.startJourney(req.body || {}, userId(req));
  res.status(201);
  return out;
});

// GET /:id   (HR)
export const getJourney = handle('journeys.get', async (req) => {
  hrOnly(req);
  return journeysService.getJourney(req.params.id);
});

// PATCH /:id   (HR) status / buddy / notes / date
export const updateJourney = handle('journeys.update', async (req) => {
  hrOnly(req);
  return journeysService.updateJourney(req.params.id, req.body || {});
});

// DELETE /:id   (HR)
export const deleteJourney = handle('journeys.delete', async (req) => {
  hrOnly(req);
  return journeysService.deleteJourney(req.params.id);
});

// POST /:id/tasks   (HR)
export const addTask = handle('journeys.addTask', async (req, res) => {
  hrOnly(req);
  const out = await journeysService.addTask(req.params.id, req.body || {}, userId(req));
  res.status(201);
  return out;
});

// PATCH /tasks/:taskId   (HR or the assignee)
export const updateTask = handle('journeys.updateTask', async (req) =>
  journeysService.updateTask(req.params.taskId, req.body || {}, actorOf(req)));

// DELETE /tasks/:taskId   (HR)
export const deleteTask = handle('journeys.deleteTask', async (req) => {
  hrOnly(req);
  return journeysService.deleteTask(req.params.taskId);
});

// GET /mine   open tasks assigned to me (any role)
export const myTasks = handle('journeys.mine', async (req) => journeysService.myTasks(myEmpId(req)));
