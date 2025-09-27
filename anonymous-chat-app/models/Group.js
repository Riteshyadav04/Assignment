const db = require('../config/database');
const logger = require('../utils/logger');

class Group {
  static async findAll() {
    try {
      const [rows] = await db.execute(
        'SELECT * FROM chat_groups WHERE is_active = TRUE ORDER BY created_at DESC'
      );
      return rows;
    } catch (error) {
      logger.error('Error finding all groups:', error);
      throw error;
    }
  }

  static async findByName(groupName) {
    try {
      const [rows] = await db.execute(
        'SELECT * FROM chat_groups WHERE group_name = ? AND is_active = TRUE',
        [groupName]
      );
      return rows[0] || null;
    } catch (error) {
      logger.error('Error finding group by name:', error);
      throw error;
    }
  }

  static async create(groupName, description = '') {
    try {
      const [result] = await db.execute(
        'INSERT INTO chat_groups (group_name, description) VALUES (?, ?)',
        [groupName, description]
      );
      
      const group = await this.findById(result.insertId);
      return group;
    } catch (error) {
      logger.error('Error creating group:', error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [rows] = await db.execute(
        'SELECT * FROM chat_groups WHERE id = ?',
        [id]
      );
      return rows[0] || null;
    } catch (error) {
      logger.error('Error finding group by ID:', error);
      throw error;
    }
  }

  static async getGroupStats() {
    try {
      const [rows] = await db.execute(`
        SELECT 
          cg.group_name,
          cg.description,
          COUNT(m.id) as message_count,
          MAX(m.created_at) as last_message_at,
          COUNT(DISTINCT m.sender_name) as unique_senders
        FROM chat_groups cg
        LEFT JOIN messages m ON cg.group_name = m.group_name
        WHERE cg.is_active = TRUE
        GROUP BY cg.id, cg.group_name, cg.description
        ORDER BY last_message_at DESC
      `);
      return rows;
    } catch (error) {
      logger.error('Error getting group stats:', error);
      throw error;
    }
  }

  static async update(groupName, updates) {
    try {
      const fields = [];
      const values = [];
      
      Object.keys(updates).forEach(key => {
        fields.push(`${key} = ?`);
        values.push(updates[key]);
      });
      
      values.push(groupName);
      
      const [result] = await db.execute(
        `UPDATE chat_groups SET ${fields.join(', ')} WHERE group_name = ?`,
        values
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error('Error updating group:', error);
      throw error;
    }
  }

  static async delete(groupName) {
    try {
      const [result] = await db.execute(
        'UPDATE chat_groups SET is_active = FALSE WHERE group_name = ?',
        [groupName]
      );
      return result.affectedRows > 0;
    } catch (error) {
      logger.error('Error deleting group:', error);
      throw error;
    }
  }
}

module.exports = Group;