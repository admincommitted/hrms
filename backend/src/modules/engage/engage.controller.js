// HTTP handlers of /api/hr/engage (company feed). Any signed-in user; HR-only actions say so. repo.handle answers
// { success, data } and turns the service's 400/403/404 errors into their status.
import { repo } from '../../utils/index.js';
import * as engageService from './engage.service.js';

const { handle, isHr, hrOnly, userId, myEmpId } = repo;

const actorOf = (req) => ({ isHr: isHr(req.user), userId: userId(req), empId: myEmpId(req), name: engageService.authorName(req.user) });

// GET /feed?limit=
export const feed = handle('engage.feed', async (req) => engageService.feed(req.query.limit, actorOf(req)));

// GET /meta   badges, categories, emojis
export const meta = handle('engage.meta', async () => engageService.meta());

// POST /announcements   (HR) { title, body, category, is_pinned, valid_to }
export const createAnnouncement = handle('engage.createAnnouncement', async (req, res) => {
  hrOnly(req);
  const out = await engageService.createAnnouncement(req.body || {}, actorOf(req));
  res.status(201);
  return out;
});

// PATCH /announcements/:id   (HR) { is_pinned }
export const updateAnnouncement = handle('engage.updateAnnouncement', async (req) => {
  hrOnly(req);
  return engageService.updateAnnouncement(req.params.id, req.body?.is_pinned);
});

// DELETE /announcements/:id   (HR)
export const deleteAnnouncement = handle('engage.deleteAnnouncement', async (req) => {
  hrOnly(req);
  return engageService.deleteAnnouncement(req.params.id);
});

// POST /posts   { kind: PRAISE|POLL|POST, body, to_emp_ids, badge, options, closes_on }
export const createPost = handle('engage.createPost', async (req, res) => {
  const out = await engageService.createPost(req.body || {}, actorOf(req));
  res.status(201);
  return out;
});

// DELETE /posts/:id   (author or HR)
export const deletePost = handle('engage.deletePost', async (req) => engageService.deletePost(req.params.id, actorOf(req)));

// POST /react   { key: 'A:5' | 'P:12', emoji }  (toggle)
export const react = handle('engage.react', async (req) => engageService.react(req.body?.key, req.body?.emoji, actorOf(req)));

// GET /comments/:key
export const listComments = handle('engage.listComments', async (req) => engageService.listComments(req.params.key, actorOf(req)));

// POST /comments   { key, body }
export const addComment = handle('engage.addComment', async (req, res) => {
  const out = await engageService.addComment(req.body?.key, req.body?.body, actorOf(req));
  res.status(201);
  return out;
});

// DELETE /comments/:id   (author or HR)
export const deleteComment = handle('engage.deleteComment', async (req) => engageService.deleteComment(req.params.id, actorOf(req)));

// POST /polls/:id/vote   { option_id }
export const vote = handle('engage.vote', async (req) => engageService.vote(req.params.id, req.body?.option_id, actorOf(req)));

// GET /praise?emp_id=
export const praiseFor = handle('engage.praiseFor', async (req) => engageService.praiseFor(req.query.emp_id));

// GET /praise/leaders?days=30
export const leaders = handle('engage.leaders', async (req) => engageService.leaders(req.query.days));
