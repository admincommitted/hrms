// /api/hr/engage – company feed: announcements, praise, polls, reactions and comments.
import express from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import * as engageController from './engage.controller.js';

const router = express.Router();

router.use(authenticate);

router.get('/feed', engageController.feed);
router.get('/meta', engageController.meta);
router.post('/announcements', engageController.createAnnouncement);
router.patch('/announcements/:id', engageController.updateAnnouncement);
router.delete('/announcements/:id', engageController.deleteAnnouncement);
router.post('/posts', engageController.createPost);
router.delete('/posts/:id', engageController.deletePost);
router.post('/react', engageController.react);
router.get('/comments/:key', engageController.listComments);
router.post('/comments', engageController.addComment);
router.delete('/comments/:id', engageController.deleteComment);
router.post('/polls/:id/vote', engageController.vote);
router.get('/praise/leaders', engageController.leaders);
router.get('/praise', engageController.praiseFor);

export default router;
