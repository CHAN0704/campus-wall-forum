const router = require('express').Router();
const ctrl = require('../controllers/userController');
const { auth } = require('../middleware/auth');
router.get('/me',               auth, ctrl.getMe);
router.get('/me/posts',         auth, ctrl.getMyPosts);
router.get('/me/saved',         auth, ctrl.getSavedPosts);
router.get('/me/notifications', auth, ctrl.getNotifications);
router.get('/me/stats',         auth, ctrl.getStats);
router.get('/:id',              ctrl.getProfile);

module.exports = router;
