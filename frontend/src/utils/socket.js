// WebSocket 连接管理 (需要先安装 socket.io-client: npm install socket.io-client)
let socket = null;

export const initSocket = (token) => {
  try {
    const io = require('socket.io-client');

    socket = io(process.env.VITE_API_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
      console.log('✅ WebSocket 已连接');
    });

    socket.on('disconnect', () => {
      console.log('❌ WebSocket 已断开');
    });

    socket.on('connect_error', (err) => {
      console.error('WebSocket 连接错误:', err.message);
    });

    return socket;
  } catch (err) {
    console.warn('⚠️  socket.io-client 未安装，实时消息功能不可用');
    console.warn('   请运行: npm install socket.io-client');
    return null;
  }
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const onMessageReceive = (callback) => {
  if (socket) {
    socket.on('message:receive', callback);
  }
};

export const onTypingStart = (callback) => {
  if (socket) {
    socket.on('typing:start', callback);
  }
};

export const onTypingStop = (callback) => {
  if (socket) {
    socket.on('typing:stop', callback);
  }
};

export const sendMessage = (data) => {
  if (socket) {
    socket.emit('message:send', data);
  }
};

export const emitTypingStart = (receiverId) => {
  if (socket) {
    socket.emit('typing:start', { receiverId });
  }
};

export const emitTypingStop = (receiverId) => {
  if (socket) {
    socket.emit('typing:stop', { receiverId });
  }
};
