-- Create database
CREATE DATABASE IF NOT EXISTS anonymous_chat 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE anonymous_chat;

-- Users table (for future authentication)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Chat groups table
CREATE TABLE IF NOT EXISTS chat_groups (
    id INT AUTO_INCREMENT PRIMARY KEY,
    group_name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_group_name (group_name),
    INDEX idx_created_at (created_at),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Messages table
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
    INDEX idx_group_timestamp (group_name, created_at),
    FULLTEXT idx_message_text (message_text),
    FOREIGN KEY fk_group_name (group_name) 
        REFERENCES chat_groups(group_name) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User sessions table (for future use)
CREATE TABLE IF NOT EXISTS user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_session_token (session_token),
    INDEX idx_expires_at (expires_at),
    FOREIGN KEY fk_user_id (user_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default groups
INSERT IGNORE INTO chat_groups (group_name, description) VALUES
('Fun Friday Group', 'Chat about weekend plans and fun activities'),
('HT Cuyotes 💬️', 'General discussion group'),
('Market jam not attending this event!', 'Event planning and coordination');

-- Insert sample messages
INSERT IGNORE INTO messages (sender_name, message_text, group_name, is_anonymous) VALUES
('Anonymous', 'Someone order [formitial]', 'Fun Friday Group', TRUE),
('Anonymous', 'hairshahshh', 'Fun Friday Group', TRUE),
('Anonymous', 'I''m Excited for this Event! Ho-Ho', 'Fun Friday Group', TRUE),
('Anonymous', 'Hello', 'HT Cuyotes 💬️', TRUE),
('Anonymous', 'Youssef!!!!!!', 'HT Cuyotes 💬️', TRUE),
('Abhog Shuklo', 'We have Surprise For you!!!', 'Market jam not attending this event!', FALSE);

-- Create application user (adjust permissions as needed)
CREATE USER IF NOT EXISTS 'chat_app_user'@'localhost' IDENTIFIED BY 'secure_password_123';
GRANT SELECT, INSERT, UPDATE, DELETE ON anonymous_chat.* TO 'chat_app_user'@'localhost';
FLUSH PRIVILEGES;

-- Create views for common queries
CREATE OR REPLACE VIEW group_message_stats AS
SELECT 
    cg.group_name,
    cg.description,
    COUNT(m.id) as total_messages,
    COUNT(DISTINCT m.sender_name) as unique_senders,
    MAX(m.created_at) as last_message_time
FROM chat_groups cg
LEFT JOIN messages m ON cg.group_name = m.group_name
WHERE cg.is_active = TRUE
GROUP BY cg.id, cg.group_name, cg.description;

-- Create event for automatic cleanup of old messages
DELIMITER $$
CREATE EVENT IF NOT EXISTS cleanup_old_messages
ON SCHEDULE EVERY 1 DAY
STARTS CURRENT_TIMESTAMP
DO
BEGIN
    DELETE FROM messages 
    WHERE created_at < DATE_SUB(NOW(), INTERVAL 90 DAY);
END$$
DELIMITER ;