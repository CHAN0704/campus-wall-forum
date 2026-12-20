const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');

exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: '用户不存在' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { bio, major, grade, wechat, avatar } = req.body;
    const update = {};
    if (bio !== undefined) update.bio = bio;
    if (major !== undefined) update.major = major;
    if (grade !== undefined) update.grade = grade;
    if (wechat !== undefined) update.wechat = wechat;
    if (avatar !== undefined) update.avatar = avatar;
    if (req.file) update.avatar = `/uploads/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true }).select('-password');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyPosts = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { author: req.user._id };
    if (status) filter.status = status;
    const posts = await Post.find(filter).sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit)).lean();
    const total = await Post.countDocuments(filter);
    res.json({ success: true, posts: posts.map(p => ({ ...p, likeCount: p.likes.length })), total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getSavedPosts = async (req, res) => {
  try {
    const posts = await Post.find({ saves: req.user._id, status: 'approved' })
      .populate('author', 'username avatar').sort({ createdAt: -1 }).lean();
    res.json({ success: true, posts: posts.map(p => ({ ...p, likeCount: p.likes.length })) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .populate('sender', 'username avatar')
      .populate('post', 'title')
      .sort({ createdAt: -1 }).limit(50);
    await Notification.updateMany({ recipient: req.user._id, read: false }, { read: true });
    await User.findByIdAndUpdate(req.user._id, { notifications: 0 });
    res.json({ success: true, notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const posts = await Post.find({ author: req.user._id });
    const totalViews = posts.reduce((a, p) => a + p.viewCount, 0);
    const totalLikes = posts.reduce((a, p) => a + p.likes.length, 0);
    const totalComments = posts.reduce((a, p) => a + p.commentCount, 0);
    res.json({ success: true, stats: {
      postCount: posts.length,
      approvedCount: posts.filter(p => p.status === 'approved').length,
      pendingCount: posts.filter(p => p.status === 'pending').length,
      totalViews, totalLikes, totalComments,
    }});
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
