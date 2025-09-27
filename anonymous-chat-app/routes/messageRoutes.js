const express = require('express');
const router = express.Router();
const MessageController = require('../controllers/messageController');
const rateLimit = require('express-rate-limit');

// Rate limiting for message sending
const messageLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    success: false,
    error: 'Too many messages sent from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiting for message retrieval
const getMessageLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // Limit each IP to 30 requests per minute
  message: {
    success: false,
    error: 'Too many requests for messages, please try again later.'
  }
});

router.post('/messages', messageLimiter, MessageController.sendMessage);
router.get('/messages/:group', getMessageLimiter, MessageController.getMessages);
router.get('/messages/:group/search', getMessageLimiter, MessageController.searchMessages);

module.exports = router;