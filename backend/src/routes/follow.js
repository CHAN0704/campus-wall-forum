const router = require('express').Router();
const ctrl = require('../controllers/followController');
const { auth } = require('../middleware/auth');

router.post('/:userId', auth, ctrl.followUser);
router.get('/:userId/followers', ctrl.getFollowers);
router.get('/:userId/following', ctrl.getFollowing);
router.get('/:userId/check', auth, ctrl.checkFollowing);
router.get('/:userId/stats', ctrl.getFollowStats);

module.exports = router;
