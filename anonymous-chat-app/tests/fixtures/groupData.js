module.exports = {
    validGroup: {
        group_name: 'Test Group',
        description: 'A test group for testing'
    },

    existingGroup: {
        group_name: 'Fun Friday Group', // Already exists in seeds
        description: 'Existing group'
    },

    invalidGroup: {
        // Missing group_name
        description: 'Invalid group data'
    },

    groupsArray: [
        {
            id: 1,
            group_name: 'Group 1',
            description: 'First test group',
            is_active: true,
            created_at: new Date('2023-01-01T00:00:00Z')
        },
        {
            id: 2,
            group_name: 'Group 2',
            description: 'Second test group',
            is_active: true,
            created_at: new Date('2023-01-02T00:00:00Z')
        }
    ]
};