const Message = require('../models/Message');
const Group = require('../models/Group');
const logger = require('../utils/logger');

class ChatService {
  static async cleanupOldMessages(days = 30) {
    try {
      const deletedCount = await Message.deleteOldMessages(days);
      logger.info(`🧹 Cleaned up ${deletedCount} messages older than ${days} days`);
      return deletedCount;
    } catch (error) {
      logger.error('Error cleaning up old messages:', error);
      throw error;
    }
  }

  static async getChatStatistics() {
    try {
      const totalMessages = await Message.getMessageCount();
      const groupStats = await Group.getGroupStats();
      const activeGroups = groupStats.length;

      return {
        totalMessages,
        activeGroups,
        groupStats
      };
    } catch (error) {
      logger.error('Error getting chat statistics:', error);
      throw error;
    }
  }

  static async exportGroupMessages(groupName, format = 'json') {
    try {
      const messages = await Message.findByGroup(groupName, 10000, 0); // Large limit for export
      
      if (format === 'json') {
        return JSON.stringify(messages, null, 2);
      } else if (format === 'csv') {
        return this.convertToCSV(messages);
      } else {
        throw new Error('Unsupported export format');
      }
    } catch (error) {
      logger.error('Error exporting messages:', error);
      throw error;
    }
  }

  static convertToCSV(messages) {
    const headers = ['ID', 'Sender', 'Message', 'Group', 'Anonymous', 'Timestamp'];
    const rows = messages.map(msg => [
      msg.id,
      `"${msg.sender_name.replace(/"/g, '""')}"`,
      `"${msg.message_text.replace(/"/g, '""')}"`,
      `"${msg.group_name}"`,
      msg.is_anonymous ? 'Yes' : 'No',
      new Date(msg.created_at).toISOString()
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.join(','))
      .join('\n');

    return csvContent;
  }

  static async searchAcrossGroups(searchTerm, limit = 50) {
    try {
      if (!searchTerm || searchTerm.trim().length < 2) {
        throw new Error('Search term must be at least 2 characters long');
      }

      const groups = await Group.findAll();
      const allResults = [];

      for (const group of groups) {
        const results = await Message.searchMessages(group.group_name, searchTerm);
        allResults.push(...results.map(msg => ({ ...msg, searchGroup: group.group_name })));
      }

      // Sort by timestamp and limit results
      return allResults
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, limit);

    } catch (error) {
      logger.error('Error searching across groups:', error);
      throw error;
    }
  }
}

module.exports = ChatService;