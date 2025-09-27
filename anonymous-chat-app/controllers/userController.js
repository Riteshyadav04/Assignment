const User = require('../models/User');
const logger = require('../utils/logger');

class UserController {
  static async createUser(req, res) {
    try {
      const { username, email, password } = req.body;
      
      // Basic validation
      if (!username || !email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Username, email, and password are required'
        });
      }

      // Check if user already exists
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: 'User already exists'
        });
      }

      // In a real application, you would hash the password here
      const password_hash = password; // This should be hashed with bcrypt

      const user = await User.create({
        username,
        email,
        password_hash
      });

      // Don't return password hash in response
      const { password_hash: _, ...userWithoutPassword } = user;

      logger.info(`✅ New user created: ${username}`);

      res.status(201).json({
        success: true,
        data: userWithoutPassword
      });

    } catch (error) {
      logger.error('Error creating user:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  static async getUserProfile(req, res) {
    try {
      const { userId } = req.params;
      
      const user = await User.findById(parseInt(userId));
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      res.json({
        success: true,
        data: user
      });

    } catch (error) {
      logger.error('Error fetching user profile:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }
}

module.exports = UserController;