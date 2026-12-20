const router = require('express').Router({ mergeParams: true });
const ctrl = require('../controllers/commentController');
const { auth } = require('../middleware/auth');

router.get('/:postId/comments', ctrl.getComments);
router.post('/:postId/comments', auth, ctrl.createComment);
router.post('/comments/:id/like', auth, ctrl.likeComment);
router.delete('/comments/:id', auth, ctrl.deleteComment);

module.exports = router;
