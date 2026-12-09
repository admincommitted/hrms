// /api/hr/learning – courses, training assignments, skill matrix, career paths.
import express from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import * as learningController from './learning.controller.js';

const router = express.Router();

router.use(authenticate);

router.get('/courses', learningController.listCourses);
router.post('/courses', learningController.createCourse);
router.put('/courses/:id', learningController.updateCourse);
router.delete('/courses/:id', learningController.deleteCourse);

router.get('/assignments', learningController.listAssignments);
router.post('/assignments', learningController.assign);
router.put('/assignments/:id', learningController.updateAssignment);
router.delete('/assignments/:id', learningController.deleteAssignment);

router.get('/skills', learningController.listSkills);
router.post('/skills', learningController.createSkill);
router.put('/skills/:id', learningController.updateSkill);
router.delete('/skills/:id', learningController.deleteSkill);
router.get('/emp-skills', learningController.listEmpSkills);
router.put('/emp-skills', learningController.setEmpSkill);

router.get('/paths', learningController.listPaths);
router.post('/paths', learningController.createPath);
router.put('/paths/:id', learningController.updatePath);
router.delete('/paths/:id', learningController.deletePath);
router.get('/readiness', learningController.readiness);

export default router;
