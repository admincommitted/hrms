// HTTP handlers of /api/hr/roster (shift roster). repo.handle answers { success, data } and turns the service's
// 400/403 errors into their status.
import { repo } from '../../utils/index.js';
import * as rosterService from './roster.service.js';

const { handle, hrOnly, userId } = repo;

// GET /shifts   shift options
export const listShifts = handle('roster.shifts', async () => rosterService.shifts());

// GET /?from=YYYY-MM-DD&to=
export const list = handle('roster.list', async (req) => rosterService.list(req.query.from, req.query.to));

// PUT /   (HR) { entries: [{ emp_id, date, shift_id | null, off }] }
export const save = handle('roster.save', async (req) => {
  hrOnly(req);
  return rosterService.save(req.body?.entries, userId(req));
});

// POST /copy   (HR) { from: weekStart, to: weekStart, emp_ids? }
export const copyWeek = handle('roster.copy', async (req) => {
  hrOnly(req);
  return rosterService.copyWeek(req.body, userId(req));
});
