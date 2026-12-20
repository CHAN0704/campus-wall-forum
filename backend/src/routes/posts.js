const router = require('express').Router();
const ctrl = require('../controllers/postController');
const { auth, optionalAuth } = require('../middleware/auth');
router.get('/',       optionalAuth, ctrl.getPosts);
router.get('/hot',    ctrl.getHotPosts);
router.get('/:id',    optionalAuth, ctrl.getPost);
router.post('/',      auth, ctrl.createPost);
router.put('/:id',    auth, ctrl.updatePost);
router.delete('/:id', auth, ctrl.deletePost);
router.delete('/:id/admin', auth, ctrl.adminDeletePost);
router.post('/:id/like',   auth, ctrl.likePost);
router.post('/:id/save',   auth, ctrl.savePost);
router.post('/:id/report', auth, ctrl.reportPost);

module.exports = router;
