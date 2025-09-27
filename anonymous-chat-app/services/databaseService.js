const db = require('../config/database');
const logger = require('../utils/logger');

class DatabaseService {
  static async healthCheck() {
    try {
      const [result] = await db.execute('SELECT 1 as health_check');
      return {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        details: result[0]
      };
    } catch (error) {
      logger.error('Database health check failed:', error);
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error.message
      };
    }
  }

  static async getDatabaseStats() {
    try {
      const [tables] = await db.execute(`
        SELECT 
          TABLE_NAME,
          TABLE_ROWS,
          DATA_LENGTH,
          INDEX_LENGTH,
          CREATE_TIME,
          UPDATE_TIME
        FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = ?
      `, [process.env.DB_NAME]);

      const [connectionStats] = await db.execute(`
        SHOW STATUS WHERE Variable_name IN (
          'Threads_connected', 
          'Threads_running',
          'Max_used_connections',
          'Aborted_connects'
        )
      `);

      return {
        tables,
        connectionStats: connectionStats.reduce((acc, row) => {
          acc[row.Variable_name] = row.Value;
          return acc;
        }, {})
      };
    } catch (error) {
      logger.error('Error getting database stats:', error);
      throw error;
    }
  }

  static async backupEssentialData() {
    try {
      const backup = {
        timestamp: new Date().toISOString(),
        groups: [],
        recentMessages: []
      };

      // Backup groups
      const [groups] = await db.execute('SELECT * FROM chat_groups WHERE is_active = TRUE');
      backup.groups = groups;

      // Backup recent messages (last 1000 from each group)
      for (const group of groups) {
        const [messages] = await db.execute(
          'SELECT * FROM messages WHERE group_name = ? ORDER BY created_at DESC LIMIT 1000',
          [group.group_name]
        );
        backup.recentMessages.push(...messages);
      }

      return backup;
    } catch (error) {
      logger.error('Error creating data backup:', error);
      throw error;
    }
  }

  static async optimizeTables() {
    try {
      const [tables] = await db.execute(`
        SELECT TABLE_NAME 
        FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'
      `, [process.env.DB_NAME]);

      for (const table of tables) {
        await db.execute(`OPTIMIZE TABLE ${table.TABLE_NAME}`);
        logger.info(`Optimized table: ${table.TABLE_NAME}`);
      }

      return {
        optimizedTables: tables.length,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Error optimizing tables:', error);
      throw error;
    }
  }
}

module.exports = DatabaseService;