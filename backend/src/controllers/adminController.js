const Post = require('../models/Post');
const User = require('../models/User');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { getOnlineCount, getOnlineUsers } = require('../utils/onlineUsers');

exports.getDashboard = async (req, res) => {
  try {
    const [totalPosts, pendingPosts, totalUsers, bannedUsers, totalComments] = await Promise.all([
      Post.countDocuments(),
      Post.countDocuments({ status: 'pending' }),
      User.countDocuments(),
      User.countDocuments({ status: 'banned' }),
      Comment.countDocuments({ status: 'active' }),
    ]);
    const today = new Date(); today.setHours(0,0,0,0);
    const todayPosts = await Post.countDocuments({ createdAt: { $gte: today } });
    const todayUsers = await User.countDocuments({ createdAt: { $gte: today } });
    const reportedPosts = await Post.countDocuments({ 'reports.0': { $exists: true } });
    const categoryStats = await Post.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const recentPosts = await Post.find({ status: 'pending' })
      .populate('author', 'username avatar').sort({ createdAt: -1 }).limit(5);

    const onlineCount = getOnlineCount();

    res.json({ success: true, dashboard: {
      totalPosts, pendingPosts, totalUsers, bannedUsers, totalComments,
      todayPosts, todayUsers, reportedPosts, categoryStats, recentPosts,
      onlineCount,
    }});
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPendingPosts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const posts = await Post.find({ status: 'pending' })
      .populate('author', 'username avatar email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit));
    const total = await Post.countDocuments({ status: 'pending' });
    res.json({ success: true, posts, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.reviewPost = async (req, res) => {
  try {
    const { action, reason } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: '帖子不存在' });
    post.status = action === 'approve' ? 'approved' : 'rejected';
    if (action === 'reject') post.rejectReason = reason || '内容不符合社区规范';
    if (action === 'approve') { post.calcHotScore(); }
    await post.save();
    await Notification.create({
      recipient: post.author, type: action === 'approve' ? 'approved' : 'rejected',
      post: post._id, content: action === 'reject' ? post.rejectReason : '你的帖子已通过审核',
    });
    await User.findByIdAndUpdate(post.author, { $inc: { notifications: 1 } });
    res.json({ success: true, message: action === 'approve' ? '已通过' : '已拒绝' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.pinPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: '帖子不存在' });
    post.pinned = !post.pinned;
    await post.save();
    res.json({ success: true, pinned: post.pinned });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, keyword } = req.query;
    const filter = {};
    if (keyword) filter.$or = [{ username: new RegExp(keyword, 'i') }, { email: new RegExp(keyword, 'i') }];
    const users = await User.find(filter).select('-password')
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    const total = await User.countDocuments(filter);
    res.json({ success: true, users, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.banUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: '用户不存在' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: '不能封禁管理员' });
    user.status = user.status === 'banned' ? 'active' : 'banned';
    await user.save();
    res.json({ success: true, status: user.status, message: user.status === 'banned' ? '已封禁' : '已解封' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleSubAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: '用户不存在' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: '不能修改主管理员权限' });

    user.role = user.role === 'sub_admin' ? 'user' : 'sub_admin';
    await user.save();
    res.json({
      success: true,
      role: user.role,
      message: user.role === 'sub_admin' ? '已授予副管理员权限' : '已撤销副管理员权限'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getReportedPosts = async (req, res) => {
  try {
    const posts = await Post.find({ 'reports.0': { $exists: true } })
      .populate('author', 'username avatar').sort({ 'reports.length': -1 });
    res.json({ success: true, posts: posts.map(p => ({ ...p.toObject(), reportCount: p.reports.length })) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.broadcastNotification = async (req, res) => {
  try {
    const { content } = req.body;
    const users = await User.find({}, '_id');
    const notifications = users.map(u => ({ recipient: u._id, type: 'system', content }));
    await Notification.insertMany(notifications);
    await User.updateMany({}, { $inc: { notifications: 1 } });
    res.json({ success: true, message: `已向 ${users.length} 位用户发送通知` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.clearReports = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: '帖子不存在' });
    post.reports = [];
    await post.save();
    res.json({ success: true, message: '举报已清除' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ————————————————————————————————————————————
 *  一键更新系统
 * ———————————————————————————————————————————— */

exports.getVersion = (_req, res) => res.json({ success: true, version: 'local-preview' });
