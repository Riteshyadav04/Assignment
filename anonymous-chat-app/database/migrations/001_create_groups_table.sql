-- Migration: 001_create_groups_table.sql
-- Description: Create chat_groups table

USE anonymous_chat;

CREATE TABLE IF NOT EXISTS chat_groups (
    id INT AUTO_INCREMENT PRIMARY KEY,
    group_name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert initial groups
INSERT IGNORE INTO chat_groups (group_name, description) VALUES
('Fun Friday Group', 'Chat about weekend plans and fun activities'),
('HT Cuyotes 💬️', 'General discussion group'),
('Market jam not attending this event!', 'Event planning and coordination');

-- Create index for better performance
CREATE INDEX idx_group_name ON chat_groups(group_name);
CREATE INDEX idx_is_active ON chat_groups(is_active);