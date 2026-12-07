'use strict';
// Engage feed — /api/hr/engage (see controllers/engage.controller.js)
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const c = require('../controllers/engage.controller');

router.use(authenticate);

router.get('/feed',                  c.feed);
router.get('/meta',                  c.meta);
router.post('/announcements',        c.createAnnouncement);
router.patch('/announcements/:id',   c.updateAnnouncement);
router.delete('/announcements/:id',  c.deleteAnnouncement);
router.post('/posts',                c.createPost);
router.delete('/posts/:id',          c.deletePost);
router.post('/react',                c.react);
router.get('/comments/:key',         c.listComments);
router.post('/comments',             c.addComment);
router.delete('/comments/:id',       c.deleteComment);
router.post('/polls/:id/vote',       c.vote);
router.get('/praise/leaders',        c.leaders);
router.get('/praise',                c.praiseFor);

module.exports = router;
