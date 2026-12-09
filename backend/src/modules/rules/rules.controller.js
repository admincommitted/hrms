// HTTP handlers of /api/hr/rules (workflow rules & HR alerts) - HR only. repo.handle answers { success, data } and
// turns the service's 400/403/404 errors into their status.
import { repo } from '../../utils/index.js';
import * as rulesService from './rules.service.js';

const { handle, hrOnly, userId } = repo;

// GET /meta   triggers and actions the UI can offer
export const meta = handle('rules.meta', async (req) => {
  hrOnly(req);
  return rulesService.meta();
});

// GET /   rules with last run
export const list = handle('rules.list', async (req) => {
  hrOnly(req);
  return rulesService.list();
});

// POST /
export const create = handle('rules.create', async (req, res) => {
  hrOnly(req);
  const out = await rulesService.create(req.body || {}, userId(req));
  res.status(201);
  return out;
});

// PUT /:id   edit / on-off
export const update = handle('rules.update', async (req) => {
  hrOnly(req);
  return rulesService.update(req.params.id, req.body || {});
});

// DELETE /:id
export const remove = handle('rules.remove', async (req) => {
  hrOnly(req);
  return rulesService.remove(req.params.id);
});

// POST /:id/preview   who would match today (nothing is changed)
export const preview = handle('rules.preview', async (req) => {
  hrOnly(req);
  return rulesService.preview(req.params.id);
});

// POST /:id/run   run now
export const runNow = handle('rules.run', async (req) => {
  hrOnly(req);
  return rulesService.runNow(req.params.id, userId(req));
});

// GET /log   recent runs
export const getLog = handle('rules.log', async (req) => {
  hrOnly(req);
  return rulesService.getLog();
});

// GET /alerts   alerts for HR (from NOTIFY actions)
export const listAlerts = handle('rules.alerts', async (req) => {
  hrOnly(req);
  return rulesService.listAlerts();
});

// PATCH /alerts/:id   { is_read }
export const readAlert = handle('rules.readAlert', async (req) => {
  hrOnly(req);
  return rulesService.readAlert(req.params.id, req.body?.is_read);
});

// POST /alerts/read-all
export const readAll = handle('rules.readAll', async (req) => {
  hrOnly(req);
  return rulesService.readAll();
});
