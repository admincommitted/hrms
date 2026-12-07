'use strict';
// Learning & skills — /api/hr/learning (see controllers/learning.controller.js)
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const c = require('../controllers/learning.controller');

router.use(authenticate);

router.get('/courses',            c.listCourses);
router.post('/courses',           c.createCourse);
router.put('/courses/:id',        c.updateCourse);
router.delete('/courses/:id',     c.deleteCourse);

router.get('/assignments',        c.listAssignments);
router.post('/assignments',       c.assign);
router.put('/assignments/:id',    c.updateAssignment);
router.delete('/assignments/:id', c.deleteAssignment);

router.get('/skills',             c.listSkills);
router.post('/skills',            c.createSkill);
router.put('/skills/:id',         c.updateSkill);
router.delete('/skills/:id',      c.deleteSkill);
router.get('/emp-skills',         c.listEmpSkills);
router.put('/emp-skills',         c.setEmpSkill);

router.get('/paths',              c.listPaths);
router.post('/paths',             c.createPath);
router.put('/paths/:id',          c.updatePath);
router.delete('/paths/:id',       c.deletePath);
router.get('/readiness',          c.readiness);

module.exports = router;
