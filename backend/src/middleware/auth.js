const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AuthSession = require('../models/AuthSession');
const { updateUserActivity } = require('../utils/onlineUsers');

async function attachSession(decoded, req) {
  if (!decoded.sessionId) return null;
  const session = await AuthSession.findOne({ _id: decoded.sessionId, user: decoded.id });
  if (!session || session.revokedAt) return false;
  session.lastSeenAt = new Date();
  await session.save().catch(() => {});
  req.authSession = session;
  return session;
}

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: '请先登录' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ success: false, message: '用户不存在' });
    if (user.status === 'banned') return res.status(403).json({ success: false, message: '账号已被封禁' });
    if (user.status === 'deleted') return res.status(403).json({ success: false, message: '账号已注销' });
    if (decoded.tokenVersion !== undefined && decoded.tokenVersion !== (user.tokenVersion || 0)) {
      return res.status(401).json({ success: false, message: '登录状态已失效，请重新登录' });
    }
    const session = await attachSession(decoded, req);
    if (session === false) return res.status(401).json({ success: false, message: '该设备登录已失效，请重新登录' });
    req.user = user;
    updateUserActivity(user._id);
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Token 无效或已过期，请重新登录' });
  }
};

const optionalAuth = async (req, _res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      await attachSession(decoded, req);
    }
  } catch {}
  next();
};

module.exports = { auth, optionalAuth };
