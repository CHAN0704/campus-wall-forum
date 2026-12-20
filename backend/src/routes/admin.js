const router = require('express').Router();
const ctrl = require('../controllers/adminController');
const { auth } = require('../middleware/auth');
const { admin, superAdmin } = require('../middleware/admin');
router.use(auth, admin);

router.get('/dashboard',          ctrl.getDashboard);
router.get('/posts/pending',      ctrl.getPendingPosts);
router.get('/posts/reported',     ctrl.getReportedPosts);
router.post('/posts/:id/review',  ctrl.reviewPost);
router.post('/posts/:id/clear-reports', ctrl.clearReports);
router.post('/posts/:id/pin',     ctrl.pinPost);
router.get('/users',              ctrl.getUsers);
router.post('/users/:id/ban',     ctrl.banUser);
router.post('/users/:id/toggle-admin', superAdmin, ctrl.toggleSubAdmin);
router.post('/notify/broadcast',  ctrl.broadcastNotification);
router.get('/version',            ctrl.getVersion);

module.exports = router;
