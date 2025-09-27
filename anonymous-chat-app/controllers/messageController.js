const Message = require('../models/Message');
const Group = require('../models/Group');
const logger = require('../utils/logger');
const { validateMessage } = require('../middleware/validation');

class MessageController {
  static async sendMessage(req, res) {
    try {
      const { sender_name, message_text, group_name, is_anonymous } = req.body;
      const ip_address = req.ip;
      const user_agent = req.get('User-Agent');
      
      // Validate input
      const { error } = validateMessage({ sender_name, message_text, group_name, is_anonymous });
      if (error) {
        return res.status(400).json({
          success: false,
          error: error.details[0].message
        });
      }

      // Check if group exists
      const group = await Group.findByName(group_name);
      if (!group) {
        return res.status(404).json({
          success: false,
          error: 'Group not found'
        });
      }

      const message = await Message.create({
        sender_name,
        message_text,
        group_name,
        is_anonymous: Boolean(is_anonymous),
        ip_address,
        user_agent
      });

      logger.info(`📨 New message sent to group: ${group_name} by ${is_anonymous ? 'Anonymous' : sender_name}`);

      res.status(201).json({
        success: true,
        data: message
      });

      // Emit to Socket.io
      req.app.get('io').to(group_name).emit('newMessage', message);

    } catch (error) {
      logger.error('Error sending message:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  static async getMessages(req, res) {
    try {
      const { group } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 50;
      const offset = (page - 1) * limit;

      // Validate parameters
      if (page < 1 || limit < 1 || limit > 100) {
        return res.status(400).json({
          success: false,
          error: 'Invalid pagination parameters'
        });
      }

      // Check if group exists
      const groupExists = await Group.findByName(group);
      if (!groupExists) {
        return res.status(404).json({
          success: false,
          error: 'Group not found'
        });
      }

      const messages = await Message.findByGroup(group, limit, offset);
      const totalMessages = await Message.getMessageCount(group);
      const totalPages = Math.ceil(totalMessages / limit);

      res.json({
        success: true,
        data: {
          messages,
          pagination: {
            currentPage: page,
            totalPages,
            totalMessages,
            hasNext: page < totalPages,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      logger.error('Error fetching messages:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  static async searchMessages(req, res) {
    try {
      const { group } = req.params;
      const { q: searchTerm } = req.query;

      if (!searchTerm || searchTerm.trim().length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term must be at least 2 characters long'
        });
      }

      // Check if group exists
      const groupExists = await Group.findByName(group);
      if (!groupExists) {
        return res.status(404).json({
          success: false,
          error: 'Group not found'
        });
      }

      const messages = await Message.searchMessages(group, searchTerm.trim());

      res.json({
        success: true,
        data: {
          messages,
          searchTerm: searchTerm.trim()
        }
      });

    } catch (error) {
      logger.error('Error searching messages:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }
}

module.exports = MessageController;