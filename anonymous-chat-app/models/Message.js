const db = require('../config/database');
const logger = require('../utils/logger');

class Message {
  static async create({ sender_name, message_text, group_name, is_anonymous = true, ip_address = null, user_agent = null }) {
    try {
      const [result] = await db.execute(
        'INSERT INTO messages (sender_name, message_text, group_name, is_anonymous, ip_address, user_agent) VALUES (?, ?, ?, ?, ?, ?)',
        [sender_name, message_text, group_name, is_anonymous, ip_address, user_agent]
      );
      
      const message = await this.findById(result.insertId);
      return message;
    } catch (error) {
      logger.error('Error creating message:', error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [rows] = await db.execute(
        'SELECT * FROM messages WHERE id = ?',
        [id]
      );
      return rows[0] || null;
    } catch (error) {
      logger.error('Error finding message by ID:', error);
      throw error;
    }
  }

  static async findByGroup(groupName, limit = 100, offset = 0) {
    try {
      const [rows] = await db.execute(
        'SELECT * FROM messages WHERE group_name = ? ORDER BY created_at ASC LIMIT ? OFFSET ?',
        [groupName, limit, offset]
      );
      return rows;
    } catch (error) {
      logger.error('Error finding messages by group:', error);
      throw error;
    }
  }

  static async getMessageCount(groupName) {
    try {
      const [rows] = await db.execute(
        'SELECT COUNT(*) as count FROM messages WHERE group_name = ?',
        [groupName]
      );
      return rows[0].count;
    } catch (error) {
      logger.error('Error getting message count:', error);
      throw error;
    }
  }

  static async deleteOldMessages(days = 30) {
    try {
      const [result] = await db.execute(
        'DELETE FROM messages WHERE created_at < DATE_SUB(NOW(), INTERVAL ? DAY)',
        [days]
      );
      logger.info(`Deleted ${result.affectedRows} old messages`);
      return result.affectedRows;
    } catch (error) {
      logger.error('Error deleting old messages:', error);
      throw error;
    }
  }

  static async searchMessages(groupName, searchTerm) {
    try {
      const [rows] = await db.execute(
        'SELECT * FROM messages WHERE group_name = ? AND message_text LIKE ? ORDER BY created_at DESC',
        [groupName, `%${searchTerm}%`]
      );
      return rows;
    } catch (error) {
      logger.error('Error searching messages:', error);
      throw error;
    }
  }
}

module.exports = Message;