USE anonymous_chat;

-- Clear existing data (optional - be careful!)
-- DELETE FROM messages;
-- DELETE FROM chat_groups;

-- Insert additional sample groups
INSERT IGNORE INTO chat_groups (group_name, description) VALUES
('Tech Talk', 'Discussions about technology and programming'),
('Music Lovers', 'Share your favorite music and artists'),
('Book Club', 'Literary discussions and recommendations'),
('Travel Buddies', 'Share travel experiences and tips'),
('Foodies United', 'Recipes and restaurant recommendations');

-- Insert sample messages for new groups
INSERT IGNORE INTO messages (sender_name, message_text, group_name, is_anonymous) VALUES
-- Tech Talk messages
('Anonymous', 'Has anyone tried the new JavaScript framework?', 'Tech Talk', TRUE),
('CodeMaster', 'I recommend learning TypeScript first', 'Tech Talk', FALSE),
('Anonymous', 'What''s the best database for a chat app?', 'Tech Talk', TRUE),

-- Music Lovers messages
('Anonymous', 'Listening to some great lo-fi beats today', 'Music Lovers', TRUE),
('MusicFan', 'Check out this new indie band I discovered!', 'Music Lovers', FALSE),
('Anonymous', 'Classic rock forever! 🎸', 'Music Lovers', TRUE),

-- Book Club messages
('Anonymous', 'Just finished reading a great sci-fi novel', 'Book Club', TRUE),
('BookWorm', 'Any recommendations for mystery books?', 'Book Club', FALSE),
('Anonymous', 'Reading is the best escape 📚', 'Book Club', TRUE),

-- Travel Buddies messages
('Anonymous', 'Planning a trip to Japan next month!', 'Travel Buddies', TRUE),
('Wanderer', 'Best beaches in Southeast Asia?', 'Travel Buddies', FALSE),
('Anonymous', 'Travel tips for Europe on a budget?', 'Travel Buddies', TRUE),

-- Foodies United messages
('Anonymous', 'Tried a new pasta recipe today - amazing!', 'Foodies United', TRUE),
('ChefExtra', 'Best pizza place in town?', 'Foodies United', FALSE),
('Anonymous', 'Anyone into vegan cooking?', 'Foodies United', TRUE);

-- Insert more messages for original groups
INSERT IGNORE INTO messages (sender_name, message_text, group_name, is_anonymous) VALUES
-- Fun Friday Group additional messages
('Anonymous', 'Any plans for the weekend?', 'Fun Friday Group', TRUE),
('PartyPerson', 'Friday night movie marathon!', 'Fun Friday Group', FALSE),
('Anonymous', 'Who''s up for some gaming?', 'Fun Friday Group', TRUE),

-- HT Cuyotes additional messages
('Anonymous', 'Great discussion today everyone!', 'HT Cuyotes 💬️', TRUE),
('RegularUser', 'Can someone help with this issue?', 'HT Cuyotes 💬️', FALSE),
('Anonymous', 'Happy to be part of this group!', 'HT Cuyotes 💬️', TRUE),

-- Market jam additional messages
('Anonymous', 'When is the next event?', 'Market jam not attending this event!', TRUE),
('Organizer', 'We''re planning something big!', 'Market jam not attending this event!', FALSE),
('Anonymous', 'Looking forward to the surprise!', 'Market jam not attending this event!', TRUE);