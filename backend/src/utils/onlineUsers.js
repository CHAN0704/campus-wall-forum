// 在线用户统计
const onlineUsers = new Set();
const userActivity = new Map();

const ACTIVITY_TIMEOUT = 5 * 60 * 1000; // 5分钟无活动视为离线

const addOnlineUser = (userId) => {
  if (!userId) return;
  onlineUsers.add(userId.toString());
  userActivity.set(userId.toString(), Date.now());
};

const removeOnlineUser = (userId) => {
  if (!userId) return;
  onlineUsers.delete(userId.toString());
  userActivity.delete(userId.toString());
};

const updateUserActivity = (userId) => {
  if (!userId) return;
  addOnlineUser(userId);
};

const cleanupInactiveUsers = () => {
  const now = Date.now();
  for (const [userId, lastActivity] of userActivity.entries()) {
    if (now - lastActivity > ACTIVITY_TIMEOUT) {
      onlineUsers.delete(userId);
      userActivity.delete(userId);
    }
  }
};

setInterval(cleanupInactiveUsers, 60 * 1000);

const getOnlineCount = () => {
  cleanupInactiveUsers();
  return onlineUsers.size;
};

const getOnlineUsers = () => {
  cleanupInactiveUsers();
  return Array.from(onlineUsers);
};

module.exports = {
  addOnlineUser,
  removeOnlineUser,
  updateUserActivity,
  getOnlineCount,
  getOnlineUsers
};
