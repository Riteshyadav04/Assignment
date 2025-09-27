module.exports = {
    validMessage: {
        sender_name: 'Test User',
        message_text: 'This is a test message',
        group_name: 'Test Group',
        is_anonymous: false
    },

    anonymousMessage: {
        sender_name: 'Anonymous',
        message_text: 'Anonymous test message',
        group_name: 'Test Group',
        is_anonymous: true
    },

    invalidMessage: {
        // Missing required fields
        message_text: 'Incomplete message'
    },

    longMessage: {
        sender_name: 'Test User',
        message_text: 'A'.repeat(1001), // Exceeds limit
        group_name: 'Test Group',
        is_anonymous: false
    },

    messagesArray: [
        {
            id: 1,
            sender_name: 'User1',
            message_text: 'First message',
            group_name: 'Test Group',
            is_anonymous: false,
            created_at: new Date('2023-01-01T10:00:00Z')
        },
        {
            id: 2,
            sender_name: 'User2',
            message_text: 'Second message',
            group_name: 'Test Group',
            is_anonymous: true,
            created_at: new Date('2023-01-01T10:05:00Z')
        }
    ]
};