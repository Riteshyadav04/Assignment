const logger = require('../utils/logger');
const Message = require('../models/Message');

class SocketService {
  constructor() {
    this.connectedUsers = new Map();
    this.userRooms = new Map();
    this.typingUsers = new Map();
  }

  handleConnection(socket, io) {
    logger.info(`🔌 New socket connection: ${socket.id}`);
    
    this.connectedUsers.set(socket.id, {
      connectedAt: new Date(),
      ip: socket.handshake.address
    });

    socket.on('joinGroup', (groupName) => {
      this.joinGroup(socket, groupName, io);
    });

    socket.on('leaveGroup', (groupName) => {
      this.leaveGroup(socket, groupName, io);
    });

    socket.on('typing', (data) => {
      this.handleTyping(socket, data, io);
    });

    socket.on('stopTyping', (data) => {
      this.handleStopTyping(socket, data, io);
    });

    socket.on('getOnlineUsers', (groupName) => {
      this.getOnlineUsers(socket, groupName, io);
    });

    // Send connection acknowledgement
    socket.emit('connected', {
      socketId: socket.id,
      timestamp: new Date().toISOString()
    });
  }

  joinGroup(socket, groupName, io) {
    try {
      // Validate group name
      if (!groupName || typeof groupName !== 'string') {
        socket.emit('error', { message: 'Invalid group name' });
        return;
      }

      // Leave previous groups
      const previousGroups = this.userRooms.get(socket.id) || [];
      previousGroups.forEach(room => {
        socket.leave(room);
        io.to(room).emit('userLeft', {
          userId: socket.id,
          username: 'User',
          timestamp: new Date().toISOString(),
          onlineCount: this.getRoomUserCount(room)
        });
        logger.info(`🚪 Socket ${socket.id} left room: ${room}`);
      });

      // Join new group
      socket.join(groupName);
      this.userRooms.set(socket.id, [groupName]);
      
      logger.info(`🚪 Socket ${socket.id} joined room: ${groupName}`);
      
      // Notify others in the group
      io.to(groupName).emit('userJoined', {
        userId: socket.id,
        username: 'User',
        timestamp: new Date().toISOString(),
        onlineCount: this.getRoomUserCount(groupName)
      });

      // Send join confirmation to user
      socket.emit('groupJoined', {
        groupName,
        onlineCount: this.getRoomUserCount(groupName),
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      logger.error('Error joining group:', error);
      socket.emit('error', { message: 'Failed to join group' });
    }
  }

  leaveGroup(socket, groupName, io) {
    try {
      socket.leave(groupName);
      
      const userRooms = this.userRooms.get(socket.id) || [];
      const updatedRooms = userRooms.filter(room => room !== groupName);
      this.userRooms.set(socket.id, updatedRooms);
      
      // Notify group
      io.to(groupName).emit('userLeft', {
        userId: socket.id,
        username: 'User',
        timestamp: new Date().toISOString(),
        onlineCount: this.getRoomUserCount(groupName)
      });
      
      logger.info(`🚪 Socket ${socket.id} left room: ${groupName}`);

    } catch (error) {
      logger.error('Error leaving group:', error);
    }
  }

  handleTyping(socket, data, io) {
    try {
      const { groupName, userName = 'Someone' } = data;
      
      if (!groupName) return;

      this.typingUsers.set(socket.id, {
        groupName,
        userName,
        lastTyping: Date.now()
      });

      socket.to(groupName).emit('userTyping', {
        userId: socket.id,
        userName,
        timestamp: new Date().toISOString()
      });

      // Auto clear typing after 3 seconds
      setTimeout(() => {
        if (this.typingUsers.get(socket.id)?.groupName === groupName) {
          this.handleStopTyping(socket, { groupName }, io);
        }
      }, 3000);

    } catch (error) {
      logger.error('Error handling typing:', error);
    }
  }

  handleStopTyping(socket, data, io) {
    try {
      const { groupName } = data;
      
      if (this.typingUsers.has(socket.id)) {
        this.typingUsers.delete(socket.id);
        socket.to(groupName).emit('userStopTyping', {
          userId: socket.id,
          timestamp: new Date().toISOString()
        });
      }

    } catch (error) {
      logger.error('Error handling stop typing:', error);
    }
  }

  getOnlineUsers(socket, groupName, io) {
    try {
      const room = io.sockets.adapter.rooms.get(groupName);
      const onlineCount = room ? room.size : 0;
      
      socket.emit('onlineUsers', {
        groupName,
        onlineCount,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      logger.error('Error getting online users:', error);
    }
  }

  getRoomUserCount(roomName) {
    const room = this.io?.sockets?.adapter?.rooms?.get(roomName);
    return room ? room.size : 0;
  }

  handleDisconnect(socket) {
    try {
      const userRooms = this.userRooms.get(socket.id) || [];
      
      userRooms.forEach(room => {
        socket.to(room).emit('userLeft', {
          userId: socket.id,
          username: 'User',
          timestamp: new Date().toISOString(),
          onlineCount: this.getRoomUserCount(room) - 1
        });
      });

      this.userRooms.delete(socket.id);
      this.connectedUsers.delete(socket.id);
      this.typingUsers.delete(socket.id);
      
      logger.info(`🔌 Socket disconnected and cleaned up: ${socket.id}`);

    } catch (error) {
      logger.error('Error handling disconnect:', error);
    }
  }

  // Broadcast message to all users in a group
  async broadcastMessage(groupName, message) {
    try {
      if (this.io) {
        this.io.to(groupName).emit('newMessage', message);
        logger.info(`📢 Message broadcasted to group: ${groupName}`);
      }
    } catch (error) {
      logger.error('Error broadcasting message:', error);
    }
  }

  // Get all connected users count
  getConnectedUsersCount() {
    return this.connectedUsers.size;
  }

  // Get all active rooms
  getActiveRooms() {
    return Array.from(new Set([...this.userRooms.values()].flat()));
  }
}

module.exports = new SocketService();