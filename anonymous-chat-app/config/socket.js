const socketIO = require('socket.io');
const logger = require('../utils/logger');
const socketService = require('../services/socketService');

const configureSocket = (server) => {
  const io = socketIO(server, {
    cors: {
      origin: process.env.SOCKET_CORS_ORIGIN || "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true
    },
    transports: ['websocket', 'polling']
  });

  io.on('connection', (socket) => {
    logger.info(`🔌 New client connected: ${socket.id}`);
    
    socketService.handleConnection(socket, io);
    
    socket.on('disconnect', (reason) => {
      logger.info(`🔌 Client disconnected: ${socket.id} - Reason: ${reason}`);
      socketService.handleDisconnect(socket);
    });
    
    socket.on('error', (error) => {
      logger.error(`❌ Socket error for ${socket.id}:`, error);
    });
  });

  return io;
};

module.exports = configureSocket;