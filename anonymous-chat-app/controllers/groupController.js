const Group = require('../models/Group');
const Message = require('../models/Message');
const logger = require('../utils/logger');
const { validateGroup } = require('../middleware/validation');

class GroupController {
  static async getAllGroups(req, res) {
    try {
      const groups = await Group.findAll();
      
      res.json({
        success: true,
        data: groups
      });
    } catch (error) {
      logger.error('Error fetching groups:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  static async getGroupStats(req, res) {
    try {
      const stats = await Group.getGroupStats();
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error('Error fetching group stats:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  static async createGroup(req, res) {
    try {
      const { group_name, description } = req.body;
      
      // Validate input
      const { error } = validateGroup({ group_name, description });
      if (error) {
        return res.status(400).json({
          success: false,
          error: error.details[0].message
        });
      }

      // Check if group already exists
      const existingGroup = await Group.findByName(group_name);
      if (existingGroup) {
        return res.status(409).json({
          success: false,
          error: 'Group already exists'
        });
      }

      const group = await Group.create(group_name, description);

      logger.info(`✅ New group created: ${group_name}`);

      res.status(201).json({
        success: true,
        data: group
      });

    } catch (error) {
      logger.error('Error creating group:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  static async updateGroup(req, res) {
    try {
      const { group } = req.params;
      const updates = req.body;
      
      // Check if group exists
      const groupExists = await Group.findByName(group);
      if (!groupExists) {
        return res.status(404).json({
          success: false,
          error: 'Group not found'
        });
      }

      const success = await Group.update(group, updates);

      if (success) {
        logger.info(`✏️ Group updated: ${group}`);
        res.json({
          success: true,
          message: 'Group updated successfully'
        });
      } else {
        res.status(400).json({
          success: false,
          error: 'Failed to update group'
        });
      }

    } catch (error) {
      logger.error('Error updating group:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  static async deleteGroup(req, res) {
    try {
      const { group } = req.params;
      
      // Check if group exists
      const groupExists = await Group.findByName(group);
      if (!groupExists) {
        return res.status(404).json({
          success: false,
          error: 'Group not found'
        });
      }

      const success = await Group.delete(group);

      if (success) {
        logger.info(`🗑️ Group deleted: ${group}`);
        res.json({
          success: true,
          message: 'Group deleted successfully'
        });
      } else {
        res.status(400).json({
          success: false,
          error: 'Failed to delete group'
        });
      }

    } catch (error) {
      logger.error('Error deleting group:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }
}

module.exports = GroupController;