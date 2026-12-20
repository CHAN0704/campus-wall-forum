const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { getHotPostsCache, setHotPostsCache, clearHotPostsCache } = require('../utils/hotPostsCache');
const { sanitizePostContent } = require('../utils/xssFilter');
const { getCache, setCache, deleteCache, deleteCachePattern } = require('../utils/redisCache');

exports.getPosts = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, sort = 'latest', keyword } = req.query;

    const cacheKey = `posts:${category || 'all'}:${sort}:${keyword || 'none'}:${page}:${limit}`;
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const filter = { status: 'approved' };
    if (category && category !== 'all') filter.category = category;
    if (keyword) filter.$text = { $search: keyword };

    const sortMap = {
      latest: { pinned: -1, createdAt: -1 },
      hot:    { pinned: -1, hotScore: -1 },
      likes:  { pinned: -1, 'likes': -1 },
    };
    const posts = await Post.find(filter)
      .populate('author', 'username avatar major grade')
      .sort(sortMap[sort] || sortMap.latest)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    const total = await Post.countDocuments(filter);

    const result = posts.map(p => ({
      ...p,
      likeCount: p.likes.length,
      liked: req.user ? p.likes.some(id => id.toString() === req.user._id.toString()) : false,
      saved: req.user ? p.saves.some(id => id.toString() === req.user._id.toString()) : false,
      author: p.anonymous ? { username: '匿名用户', avatar: '' } : p.author,
    }));

    const response = { success: true, posts: result, total, page: Number(page), pages: Math.ceil(total / limit) };
    await setCache(cacheKey, response, 60);

    res.json(response);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPost = async (req, res) => {
  try {
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ success: false, message: '帖子不存在' });
    }
    const post = await Post.findById(req.params.id)
      .populate('author', 'username avatar major grade bio');

    // 如果帖子不存在，返回404
    if (!post) return res.status(404).json({ success: false, message: '帖子不存在' });

    // 如果帖子未通过审核，只有管理员和作者可以查看
    if (post.status !== 'approved') {
      if (!req.user || (req.user._id.toString() !== post.author._id.toString() && req.user.role !== 'admin')) {
        return res.status(404).json({ success: false, message: '帖子不存在' });
      }
    }

    post.viewCount += 1;
    post.calcHotScore();
    await post.save();
    const obj = post.toObject();
    obj.likeCount = obj.likes.length;
    obj.liked = req.user ? obj.likes.some(id => id.toString() === req.user?._id.toString()) : false;
    obj.saved = req.user ? obj.saves.some(id => id.toString() === req.user?._id.toString()) : false;
    if (obj.anonymous) obj.author = { username: '匿名用户', avatar: '' };
    res.json({ success: true, post: obj });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createPost = async (req, res) => {
  try {
    let { title, content, category, tags, anonymous } = req.body;

    const sanitized = sanitizePostContent({ title, content, tags: typeof tags === 'string' ? JSON.parse(tags) : tags });
    title = sanitized.title;
    content = sanitized.content;
    tags = sanitized.tags;

    // 公告板块权限检查
    if (category === 'notice' && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: '只有管理员可以发布公告' });
    }

    const images = req.files?.map(f => `/uploads/${f.filename}`) || [];

    // 解析 tags，支持字符串和 JSON 格式
    let parsedTags = [];
    if (tags && tags !== '[]' && tags !== '') {
      try {
        // 尝试作为 JSON 解析
        const parsed = JSON.parse(tags);
        parsedTags = Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        // JSON 解析失败，作为普通字符串处理
        parsedTags = String(tags).split(/[,，\s]+/).filter(Boolean);
      }
    }

    // 应用审核结果
    const auditResult = req.auditResult || {
      auditStatus: 'pending',
      status: 'pending',
      riskLevel: 'low',
      rejectReason: '',
      aiScore: 0
    };

    const post = await Post.create({
      author: req.user._id,
      title,
      content,
      category,
      tags: parsedTags,
      anonymous: anonymous === 'true' || anonymous === true,
      images,
      ...auditResult
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { 'stats.postCount': 1 } });

    // 根据审核状态返回不同消息
    let message = '发布成功，等待审核';
    if (auditResult.auditStatus === 'auto_passed') {
      message = '发布成功';
    } else if (auditResult.auditStatus === 'rejected') {
      message = `发布失败: ${auditResult.rejectReason}`;
    } else if (auditResult.auditStatus === 'pending') {
      message = '内容提交成功，正在排队审核中';
    }

    res.status(201).json({
      success: auditResult.auditStatus !== 'rejected',
      message,
      post,
      auditStatus: auditResult.auditStatus
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: '帖子不存在' });
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: '无权限修改' });
    }
    const { title, content, category, tags } = req.body;
    Object.assign(post, { title, content, category, tags: tags ? JSON.parse(tags) : post.tags, status: 'pending' });
    await post.save();
    res.json({ success: true, message: '修改成功，重新等待审核', post });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: '帖子不存在' });
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: '无权限删除' });
    }
    await post.deleteOne();
    await User.findByIdAndUpdate(post.author, { $inc: { 'stats.postCount': -1 } });
    res.json({ success: true, message: '删除成功' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: '帖子不存在' });
    const uid = req.user._id;
    const liked = post.likes.includes(uid);
    liked ? post.likes.pull(uid) : post.likes.push(uid);
    post.calcHotScore();
    await post.save();
    if (!liked && post.author.toString() !== uid.toString()) {
      await Notification.create({ recipient: post.author, sender: uid, type: 'like', post: post._id });
      await User.findByIdAndUpdate(post.author, { $inc: { notifications: 1 } });
    }
    res.json({ success: true, liked: !liked, likeCount: post.likes.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.savePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: '帖子不存在' });
    const uid = req.user._id;
    const saved = post.saves.includes(uid);
    saved ? post.saves.pull(uid) : post.saves.push(uid);
    await post.save();
    res.json({ success: true, saved: !saved });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.reportPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: '帖子不存在' });
    post.reports.push({ user: req.user._id, reason: req.body.reason, time: new Date() });
    await post.save();
    res.json({ success: true, message: '举报已提交，感谢你的反馈' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.adminDeletePost = async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'sub_admin') {
      return res.status(403).json({ success: false, message: '无权限，仅管理员可删除' });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: '帖子不存在' });
    await post.deleteOne();
    await User.findByIdAndUpdate(post.author, { $inc: { 'stats.postCount': -1 } });
    res.json({ success: true, message: '删除成功' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getHotPosts = async (req, res) => {
  try {
    const cacheKey = 'posts:hot:top10';
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const memCached = getHotPostsCache();
    if (memCached) {
      return res.json({ success: true, posts: memCached });
    }

    const posts = await Post.find({ status: 'approved' })
      .populate('author', 'username avatar')
      .sort({ hotScore: -1 })
      .limit(10)
      .lean();

    const result = posts.map(p => ({ ...p, likeCount: p.likes.length }));
    setHotPostsCache(result);
    await setCache(cacheKey, { success: true, posts: result }, 300);

    res.json({ success: true, posts: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
