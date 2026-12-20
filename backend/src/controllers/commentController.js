const Comment = require('../models/Comment');
const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');

exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.postId, parent: null, status: 'active' })
      .populate('author', 'username avatar major')
      .sort({ createdAt: 1 })
      .lean();
    const withReplies = await Promise.all(comments.map(async c => {
      const replies = await Comment.find({ parent: c._id, status: 'active' })
        .populate('author', 'username avatar')
        .populate('replyTo', 'username')
        .lean();
      return { ...c, likeCount: c.likes.length, replies: replies.map(r => ({ ...r, likeCount: r.likes.length })) };
    }));
    res.json({ success: true, comments: withReplies });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createComment = async (req, res) => {
  try {
    const { content, anonymous, parentId, replyToId } = req.body;
    const post = await Post.findById(req.params.postId);
    if (!post || post.status !== 'approved') return res.status(404).json({ success: false, message: '帖子不存在' });
    const comment = await Comment.create({
      post: post._id, author: req.user._id, content,
      anonymous: anonymous === true,
      parent: parentId || null, replyTo: replyToId || null,
    });
    await Post.findByIdAndUpdate(post._id, { $inc: { commentCount: 1 } });
    if (post.author.toString() !== req.user._id.toString()) {
      await Notification.create({ recipient: post.author, sender: req.user._id, type: 'comment', post: post._id, comment: comment._id });
      await User.findByIdAndUpdate(post.author, { $inc: { notifications: 1 } });
    }
    const populated = await comment.populate('author', 'username avatar major');
    res.status(201).json({ success: true, comment: { ...populated.toObject(), likeCount: 0 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.likeComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: '评论不存在' });
    const uid = req.user._id;
    const liked = comment.likes.includes(uid);
    liked ? comment.likes.pull(uid) : comment.likes.push(uid);
    await comment.save();
    res.json({ success: true, liked: !liked, likeCount: comment.likes.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: '评论不存在' });
    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: '无权限删除' });
    }
    comment.status = 'deleted';
    await comment.save();
    await Post.findByIdAndUpdate(comment.post, { $inc: { commentCount: -1 } });
    res.json({ success: true, message: '删除成功' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
