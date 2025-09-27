const Group = require('../../models/Group');
const db = require('../../config/database');

jest.mock('../../config/database');

describe('Group Model', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('findAll', () => {
        it('should return all active groups', async () => {
            const mockGroups = [
                { id: 1, group_name: 'Group 1', is_active: true },
                { id: 2, group_name: 'Group 2', is_active: true }
            ];

            db.execute.mockResolvedValueOnce([mockGroups]);

            const result = await Group.findAll();

            expect(db.execute).toHaveBeenCalledWith(
                'SELECT * FROM chat_groups WHERE is_active = TRUE ORDER BY created_at DESC'
            );
            expect(result).toEqual(mockGroups);
        });
    });

    describe('findByName', () => {
        it('should return group by name', async () => {
            const mockGroup = { id: 1, group_name: 'Test Group' };
            db.execute.mockResolvedValueOnce([[mockGroup]]);

            const result = await Group.findByName('Test Group');

            expect(db.execute).toHaveBeenCalledWith(
                'SELECT * FROM chat_groups WHERE group_name = ? AND is_active = TRUE',
                ['Test Group']
            );
            expect(result).toEqual(mockGroup);
        });

        it('should return null for non-existent group', async () => {
            db.execute.mockResolvedValueOnce([[]]);

            const result = await Group.findByName('NonExistent');

            expect(result).toBeNull();
        });
    });

    describe('create', () => {
        it('should create a new group', async () => {
            const mockGroup = { id: 1, group_name: 'New Group' };
            
            db.execute.mockResolvedValueOnce([{ insertId: 1 }])
                     .mockResolvedValueOnce([[mockGroup]]);

            const result = await Group.create('New Group', 'Test description');

            expect(db.execute).toHaveBeenCalledWith(
                'INSERT INTO chat_groups (group_name, description) VALUES (?, ?)',
                ['New Group', 'Test description']
            );
            expect(result).toEqual(mockGroup);
        });
    });
});