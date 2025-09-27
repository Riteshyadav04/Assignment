-- Migration: 002_create_messages_table.sql
-- Description: Create messages table with foreign key

USE anonymous_chat;

CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender_name VARCHAR(255) NOT NULL,
    message_text TEXT NOT NULL,
    group_name VARCHAR(255) NOT NULL,
    is_anonymous BOOLEAN DEFAULT TRUE,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_group_name (group_name),
    INDEX idx_created_at (created_at),
    INDEX idx_sender_anonymous (sender_name, is_anonymous),
    FULLTEXT idx_message_text (message_text),
    FOREIGN KEY fk_group_name (group_name) 
        REFERENCES chat_groups(group_name) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample messages
INSERT IGNORE INTO messages (sender_name, message_text, group_name, is_anonymous) VALUES
('Anonymous', 'Someone order [formitial]', 'Fun Friday Group', TRUE),
('Anonymous', 'hairshahshh', 'Fun Friday Group', TRUE),
('Anonymous', 'I''m Excited for this Event! Ho-Ho', 'Fun Friday Group', TRUE),
('Anonymous', 'Hello', 'HT Cuyotes 💬️', TRUE),
('Anonymous', 'Youssef!!!!!!', 'HT Cuyotes 💬️', TRUE),
('Abhog Shuklo', 'We have Surprise For you!!!', 'Market jam not attending this event!', FALSE);