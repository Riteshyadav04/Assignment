module.exports = {
  // Application constants
  APP: {
    NAME: 'Anonymous Chat App',
    VERSION: '1.0.0',
    DESCRIPTION: 'Real-time anonymous chat application'
  },

  // HTTP Status Codes
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503
  },

  // Database constants
  DB: {
    MAX_CONNECTIONS: 10,
    CONNECTION_TIMEOUT: 60000,
    ACQUIRE_TIMEOUT: 60000,
    TIMEOUT: 60000
  },

  // Validation constants
  VALIDATION: {
    USERNAME: {
      MIN_LENGTH: 3,
      MAX_LENGTH: 30
    },
    EMAIL: {
      MAX_LENGTH: 100
    },
    PASSWORD: {
      MIN_LENGTH: 6,
      MAX_LENGTH: 255
    },
    MESSAGE: {
      MIN_LENGTH: 1,
      MAX_LENGTH: 1000
    },
    GROUP_NAME: {
      MIN_LENGTH: 1,
      MAX_LENGTH: 255
    }
  },

  // Socket events
  SOCKET_EVENTS: {
    // Connection events
    CONNECTION: 'connection',
    DISCONNECT: 'disconnect',
    CONNECTED: 'connected',
    
    // Group events
    JOIN_GROUP: 'joinGroup',
    LEAVE_GROUP: 'leaveGroup',
    GROUP_JOINED: 'groupJoined',
    
    // Message events
    NEW_MESSAGE: 'newMessage',
    MESSAGE_SENT: 'messageSent',
    
    // User events
    USER_JOINED: 'userJoined',
    USER_LEFT: 'userLeft',
    TYPING: 'typing',
    STOP_TYPING: 'stopTyping',
    USER_TYPING: 'userTyping',
    USER_STOP_TYPING: 'userStopTyping',
    
    // Status events
    ONLINE_USERS: 'onlineUsers',
    GET_ONLINE_USERS: 'getOnlineUsers',
    
    // Error events
    ERROR: 'error'
  },

  // Rate limiting
  RATE_LIMIT: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100,
    MESSAGE: 'Too many requests from this IP, please try again later.'
  },

  // Security
  SECURITY: {
    JWT_EXPIRES_IN: '7d',
    BCRYPT_ROUNDS: 12,
    SESSION_TIMEOUT: 24 * 60 * 60 * 1000 // 24 hours
  },

  // File upload
  FILE_UPLOAD: {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif'],
    UPLOAD_PATH: 'uploads/'
  },

  // Pagination
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 50,
    MAX_LIMIT: 100
  },

  // Cache
  CACHE: {
    TTL: 300, // 5 minutes
    CHECK_PERIOD: 120 // 2 minutes
  }
};