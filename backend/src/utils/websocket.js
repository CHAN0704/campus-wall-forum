// WebSocket 服务 (需要先安装 socket.io: npm install socket.io)
const jwt = require('jsonwebtoken');
const Message = require('../models/Message');

const onlineUsers = new Map();

const initializeWebSocket = (server) => {
  // 注意: 需要先安装 socket.io
  // 运行: npm install socket.io
  let io;
  try {
    const socketIO = require('socket.io');
    io = socketIO(server, {
      cors: {
        origin: process.env.NODE_ENV === 'production' ? process.env.FRONTEND_URL : '*',
        credentials: true
      }
    });
  } catch (err) {
    console.warn('⚠️  socket.io 未安装，WebSocket 功能不可用');
    console.warn('   请运行: npm install socket.io');
    return null;
  }

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('认证失败'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(new Error('Token 无效'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    console.log(`✅ 用户 ${userId} 已连接 WebSocket`);

    onlineUsers.set(userId, socket.id);
    io.emit('user:online', { userId });

    socket.on('message:send', async (data) => {
      try {
        const { receiverId, content, type = 'text', imageUrl } = data;

        const message = await Message.create({
          sender: userId,
          receiver: receiverId,
          content: content || '',
          type,
          imageUrl
        });

        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'username avatar')
          .populate('receiver', 'username avatar');

        socket.emit('message:sent', { success: true, message: populatedMessage });

        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('message:receive', populatedMessage);
        }
      } catch (err) {
        socket.emit('message:error', { message: err.message });
      }
    });

    socket.on('message:read', async (data) => {
      try {
        const { messageIds } = data;
        await Message.updateMany(
          { _id: { $in: messageIds }, receiver: userId },
          { read: true, readAt: new Date() }
        );

        socket.emit('message:read:success', { messageIds });
      } catch (err) {
        socket.emit('message:error', { message: err.message });
      }
    });

    socket.on('typing:start', (data) => {
      const { receiverId } = data;
      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing:start', { userId });
      }
    });

    socket.on('typing:stop', (data) => {
      const { receiverId } = data;
      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing:stop', { userId });
      }
    });

    socket.on('disconnect', () => {
      console.log(`❌ 用户 ${userId} 断开 WebSocket`);
      onlineUsers.delete(userId);
      io.emit('user:offline', { userId });
    });
  });

  return io;
};

module.exports = { initializeWebSocket };
