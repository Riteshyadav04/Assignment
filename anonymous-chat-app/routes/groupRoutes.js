const express = require('express');
const router = express.Router();
const GroupController = require('../controllers/groupController');
const rateLimit = require('express-rate-limit');

// Rate limiting for group operations
const groupLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 20, // Limit each IP to 20 requests per windowMs
  message: {
    success: false,
    error: 'Too many group operations, please try again later.'
  }
});

router.get('/groups', GroupController.getAllGroups);
router.get('/groups/stats', GroupController.getGroupStats);
router.post('/groups', groupLimiter, GroupController.createGroup);
router.put('/groups/:group', groupLimiter, GroupController.updateGroup);
router.delete('/groups/:group', groupLimiter, GroupController.deleteGroup);

module.exports = router;