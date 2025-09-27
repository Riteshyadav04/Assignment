const request = require('supertest');
const app = require('../../server');
const db = require('../../config/database');

describe('API Integration Tests', () => {
    beforeAll(async () => {
        // Setup test database connection
    });

    afterAll(async () => {
        // Close database connection
    });

    describe('GET /api/groups', () => {
        it('should return all chat groups', async () => {
            const response = await request(app)
                .get('/api/groups')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(Array.isArray(response.body.data)).toBe(true);
        });
    });

    describe('POST /api/messages', () => {
        it('should create a new message', async () => {
            const messageData = {
                sender_name: 'Test User',
                message_text: 'Hello World',
                group_name: 'Test Group',
                is_anonymous: false
            };

            const response = await request(app)
                .post('/api/messages')
                .send(messageData)
                .expect(201);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toHaveProperty('id');
        });

        it('should validate message data', async () => {
            const response = await request(app)
                .post('/api/messages')
                .send({}) // Empty data
                .expect(400);

            expect(response.body.success).toBe(false);
        });
    });

    describe('GET /api/messages/:group', () => {
        it('should return messages for a group', async () => {
            const response = await request(app)
                .get('/api/messages/Test%20Group')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toHaveProperty('messages');
            expect(response.body.data).toHaveProperty('pagination');
        });
    });
});