const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const rateLimit = require('express-rate-limit');

// Rate limiting for user operations
const userLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  message: {
    success: false,
    error: 'Too many user operations, please try again later.'
  }
});

router.post('/users', userLimiter, UserController.createUser);
router.get('/users/:userId', userLimiter, UserController.getUserProfile);

module.exports = router;