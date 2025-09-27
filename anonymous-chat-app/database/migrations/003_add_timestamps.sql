-- Migration: 003_add_timestamps.sql
-- Description: Add created_at and updated_at timestamps to all tables

USE anonymous_chat;

-- Add updated_at to chat_groups if it doesn't exist
ALTER TABLE chat_groups 
MODIFY COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Add updated_at to messages if it doesn't exist
ALTER TABLE messages 
MODIFY COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Create updated_at trigger for chat_groups (if needed)
DROP TRIGGER IF EXISTS update_chat_groups_timestamp;
DELIMITER $$
CREATE TRIGGER update_chat_groups_timestamp
BEFORE UPDATE ON chat_groups
FOR EACH ROW
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END$$
DELIMITER ;

-- Create updated_at trigger for messages (if needed)
DROP TRIGGER IF EXISTS update_messages_timestamp;
DELIMITER $$
CREATE TRIGGER update_messages_timestamp
BEFORE UPDATE ON messages
FOR EACH ROW
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END$$
DELIMITER ;

-- Add additional indexes for better performance
CREATE INDEX IF NOT EXISTS idx_group_timestamp ON messages(group_name, created_at);
CREATE INDEX IF NOT EXISTS idx_message_search ON messages(message_text(255));