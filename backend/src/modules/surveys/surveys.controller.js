// HTTP handlers of /api/hr/surveys (pulse surveys & eNPS). repo.handle answers { success, data } and turns the
// service's 400/403/404/409 errors into their status.
import { repo } from '../../utils/index.js';
import * as surveysService from './surveys.service.js';

const { handle, isHr, hrOnly, userId, myEmpId } = repo;

const actorOf = (req) => ({ isHr: isHr(req.user), userId: userId(req), empId: myEmpId(req) });

// GET /   HR: all; others: open ones
export const list = handle('surveys.list', async (req) => surveysService.list(actorOf(req)));

// POST /   (HR) { title, description, kind, questions, anonymous, closes_on, status }
export const create = handle('surveys.create', async (req, res) => {
  hrOnly(req);
  const out = await surveysService.create(req.body || {}, userId(req));
  res.status(201);
  return out;
});

// PUT /:id   (HR) edit / open / close
export const update = handle('surveys.update', async (req) => {
  hrOnly(req);
  return surveysService.update(req.params.id, req.body || {});
});

// DELETE /:id   (HR)
export const remove = handle('surveys.remove', async (req) => {
  hrOnly(req);
  return surveysService.remove(req.params.id);
});

// GET /:id   one survey to answer
export const getOne = handle('surveys.get', async (req) => surveysService.getOne(req.params.id, actorOf(req)));

// POST /:id/respond   { answers: { [questionId]: value } }
export const respond = handle('surveys.respond', async (req, res) => {
  const out = await surveysService.respond(req.params.id, req.body?.answers, actorOf(req));
  res.status(201);
  return out;
});

// GET /:id/results   (HR)
export const results = handle('surveys.results', async (req) => {
  hrOnly(req);
  return surveysService.results(req.params.id);
});
