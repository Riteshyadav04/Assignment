const User = require('../../models/User');
const db = require('../../config/database');

jest.mock('../../config/database');

describe('User Model', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a new user', async () => {
            const mockUser = {
                id: 1,
                username: 'testuser',
                email: 'test@example.com'
            };

            db.execute.mockResolvedValueOnce([{ insertId: 1 }])
                     .mockResolvedValueOnce([[mockUser]]);

            const result = await User.create({
                username: 'testuser',
                email: 'test@example.com',
                password_hash: 'hashedpassword'
            });

            expect(db.execute).toHaveBeenCalledWith(
                'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
                ['testuser', 'test@example.com', 'hashedpassword']
            );
            expect(result).toEqual(mockUser);
        });
    });

    describe('findByEmail', () => {
        it('should find user by email', async () => {
            const mockUser = { id: 1, email: 'test@example.com' };
            db.execute.mockResolvedValueOnce([[mockUser]]);

            const result = await User.findByEmail('test@example.com');

            expect(db.execute).toHaveBeenCalledWith(
                'SELECT * FROM users WHERE email = ?',
                ['test@example.com']
            );
            expect(result).toEqual(mockUser);
        });

        it('should return null for non-existent email', async () => {
            db.execute.mockResolvedValueOnce([[]]);

            const result = await User.findByEmail('nonexistent@example.com');

            expect(result).toBeNull();
        });
    });
});