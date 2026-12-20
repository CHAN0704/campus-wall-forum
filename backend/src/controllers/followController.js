const Follow = require('../models/Follow');
const User = require('../models/User');
const Notification = require('../models/Notification');

exports.followUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: '不能关注自己' });
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    const existingFollow = await Follow.findOne({
      follower: req.user._id,
      following: userId
    });

    if (existingFollow) {
      await existingFollow.deleteOne();
      return res.json({ success: true, message: '已取消关注', isFollowing: false });
    }

    await Follow.create({
      follower: req.user._id,
      following: userId
    });

    await Notification.create({
      recipient: userId,
      sender: req.user._id,
      type: 'follow',
      content: `${req.user.username} 关注了你`
    });

    res.json({ success: true, message: '关注成功', isFollowing: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getFollowers = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const followers = await Follow.find({ following: userId })
      .populate('follower', 'username avatar bio')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    const total = await Follow.countDocuments({ following: userId });

    res.json({
      success: true,
      followers: followers.map(f => f.follower),
      total,
      page: Number(page),
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getFollowing = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const following = await Follow.find({ follower: userId })
      .populate('following', 'username avatar bio')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    const total = await Follow.countDocuments({ follower: userId });

    res.json({
      success: true,
      following: following.map(f => f.following),
      total,
      page: Number(page),
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.checkFollowing = async (req, res) => {
  try {
    const { userId } = req.params;

    const isFollowing = await Follow.exists({
      follower: req.user._id,
      following: userId
    });

    res.json({ success: true, isFollowing: !!isFollowing });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getFollowStats = async (req, res) => {
  try {
    const { userId } = req.params;

    const [followersCount, followingCount] = await Promise.all([
      Follow.countDocuments({ following: userId }),
      Follow.countDocuments({ follower: userId })
    ]);

    res.json({
      success: true,
      stats: {
        followers: followersCount,
        following: followingCount
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
