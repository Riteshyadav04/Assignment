const Message = require('../../models/Message');
const db = require('../../config/database');

// Mock database connection
jest.mock('../../config/database', () => ({
    execute: jest.fn()
}));

describe('Message Model', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a new message successfully', async () => {
            const mockMessage = {
                id: 1,
                sender_name: 'Test User',
                message_text: 'Hello World',
                group_name: 'Test Group',
                is_anonymous: false,
                created_at: new Date()
            };

            db.execute.mockResolvedValueOnce([{ insertId: 1 }]) // Insert
                     .mockResolvedValueOnce([[mockMessage]]);   // Select

            const result = await Message.create({
                sender_name: 'Test User',
                message_text: 'Hello World',
                group_name: 'Test Group',
                is_anonymous: false
            });

            expect(db.execute).toHaveBeenCalledTimes(2);
            expect(result).toEqual(mockMessage);
        });

        it('should handle database errors', async () => {
            db.execute.mockRejectedValueOnce(new Error('Database error'));

            await expect(Message.create({
                sender_name: 'Test User',
                message_text: 'Hello World',
                group_name: 'Test Group'
            })).rejects.toThrow('Database error');
        });
    });

    describe('findByGroup', () => {
        it('should retrieve messages for a group', async () => {
            const mockMessages = [
                { id: 1, message_text: 'Message 1' },
                { id: 2, message_text: 'Message 2' }
            ];

            db.execute.mockResolvedValueOnce([mockMessages]);

            const result = await Message.findByGroup('Test Group', 10, 0);

            expect(db.execute).toHaveBeenCalledWith(
                'SELECT * FROM messages WHERE group_name = ? ORDER BY created_at ASC LIMIT ? OFFSET ?',
                ['Test Group', 10, 0]
            );
            expect(result).toEqual(mockMessages);
        });
    });

    describe('getMessageCount', () => {
        it('should return message count for a group', async () => {
            db.execute.mockResolvedValueOnce([[{ count: 5 }]]);

            const result = await Message.getMessageCount('Test Group');

            expect(db.execute).toHaveBeenCalledWith(
                'SELECT COUNT(*) as count FROM messages WHERE group_name = ?',
                ['Test Group']
            );
            expect(result).toBe(5);
        });
    });
});