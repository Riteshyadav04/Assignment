const db = require('../config/database');
const logger = require('../utils/logger');

class User {
  static async create({ username, email, password_hash }) {
    try {
      const [result] = await db.execute(
        'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
        [username, email, password_hash]
      );
      
      const user = await this.findById(result.insertId);
      return user;
    } catch (error) {
      logger.error('Error creating user:', error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [rows] = await db.execute(
        'SELECT id, username, email, created_at FROM users WHERE id = ?',
        [id]
      );
      return rows[0] || null;
    } catch (error) {
      logger.error('Error finding user by ID:', error);
      throw error;
    }
  }

  static async findByEmail(email) {
    try {
      const [rows] = await db.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );
      return rows[0] || null;
    } catch (error) {
      logger.error('Error finding user by email:', error);
      throw error;
    }
  }

  static async updateLastLogin(userId) {
    try {
      await db.execute(
        'UPDATE users SET last_login = NOW() WHERE id = ?',
        [userId]
      );
      return true;
    } catch (error) {
      logger.error('Error updating last login:', error);
      throw error;
    }
  }
}

module.exports = User;