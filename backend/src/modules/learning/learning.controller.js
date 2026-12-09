// HTTP handlers of /api/hr/learning (courses, assignments, skills, career paths). Writes are HR only, except a learner
// updating their own assignment or rating their own skills. repo.handle answers { success, data } and turns the
// service's 400/403/404 errors into their status.
import { repo } from '../../utils/index.js';
import * as learningService from './learning.service.js';

const { handle, isHr, hrOnly, userId, myEmpId } = repo;

const actorOf = (req) => ({ isHr: isHr(req.user), empId: myEmpId(req), userId: userId(req) });

// ── Courses ─────────────────────────────────────────────────────────────────
// GET /courses
export const listCourses = handle('learn.courses', async () => learningService.listCourses());

// POST /courses   (HR)
export const createCourse = handle('learn.saveCourse', async (req, res) => {
  hrOnly(req);
  const out = await learningService.createCourse(req.body || {}, userId(req));
  res.status(201);
  return out;
});

// PUT /courses/:id   (HR)
export const updateCourse = handle('learn.saveCourse', async (req) => {
  hrOnly(req);
  return learningService.updateCourse(req.params.id, req.body || {});
});

// DELETE /courses/:id   (HR)
export const deleteCourse = handle('learn.deleteCourse', async (req) => {
  hrOnly(req);
  return learningService.deleteCourse(req.params.id);
});

// ── Assignments ─────────────────────────────────────────────────────────────
// GET /assignments?course_id=&emp_id=
export const listAssignments = handle('learn.assignments', async (req) =>
  learningService.listAssignments({ courseId: req.query.course_id, empId: req.query.emp_id }, actorOf(req)));

// POST /assignments   (HR) { course_id, emp_ids, due_date }
export const assign = handle('learn.assign', async (req, res) => {
  hrOnly(req);
  const out = await learningService.assign(req.body || {}, userId(req));
  res.status(201);
  return out;
});

// PUT /assignments/:id   (HR or the learner)
export const updateAssignment = handle('learn.updateAssignment', async (req) =>
  learningService.updateAssignment(req.params.id, req.body || {}, actorOf(req)));

// DELETE /assignments/:id   (HR)
export const deleteAssignment = handle('learn.deleteAssignment', async (req) => {
  hrOnly(req);
  return learningService.deleteAssignment(req.params.id);
});

// ── Skills ──────────────────────────────────────────────────────────────────
// GET /skills
export const listSkills = handle('learn.skills', async () => learningService.listSkills());

// POST /skills   (HR)
export const createSkill = handle('learn.saveSkill', async (req, res) => {
  hrOnly(req);
  const out = await learningService.createSkill(req.body || {}, userId(req));
  res.status(201);
  return out;
});

// PUT /skills/:id   (HR)
export const updateSkill = handle('learn.saveSkill', async (req) => {
  hrOnly(req);
  return learningService.updateSkill(req.params.id, req.body || {});
});

// DELETE /skills/:id   (HR)
export const deleteSkill = handle('learn.deleteSkill', async (req) => {
  hrOnly(req);
  return learningService.deleteSkill(req.params.id);
});

// GET /emp-skills?emp_id=
export const listEmpSkills = handle('learn.empSkills', async (req) => learningService.listEmpSkills(req.query.emp_id, actorOf(req)));

// PUT /emp-skills   (HR or the employee for self) { emp_id, skill_id, level, target_level }
export const setEmpSkill = handle('learn.setEmpSkill', async (req) => learningService.setEmpSkill(req.body || {}, actorOf(req)));

// ── Career paths ────────────────────────────────────────────────────────────
// GET /paths
export const listPaths = handle('learn.paths', async () => learningService.listPaths());

// POST /paths   (HR)
export const createPath = handle('learn.savePath', async (req, res) => {
  hrOnly(req);
  const out = await learningService.createPath(req.body || {}, userId(req));
  res.status(201);
  return out;
});

// PUT /paths/:id   (HR)
export const updatePath = handle('learn.savePath', async (req) => {
  hrOnly(req);
  return learningService.updatePath(req.params.id, req.body || {});
});

// DELETE /paths/:id   (HR)
export const deletePath = handle('learn.deletePath', async (req) => {
  hrOnly(req);
  return learningService.deletePath(req.params.id);
});

// GET /readiness?emp_id=&path_id=
export const readiness = handle('learn.readiness', async (req) =>
  learningService.readiness(req.query.emp_id, req.query.path_id, actorOf(req)));
