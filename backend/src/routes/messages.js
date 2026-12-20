const router = require('express').Router();
const ctrl = require('../controllers/messageController');
const { auth } = require('../middleware/auth');

router.get('/conversations', auth, ctrl.getConversations);
router.get('/unread-count', auth, ctrl.getUnreadCount);
router.get('/:userId', auth, ctrl.getMessages);
router.post('/', auth, ctrl.sendMessage);
router.put('/mark-read', auth, ctrl.markAsRead);

module.exports = router;
