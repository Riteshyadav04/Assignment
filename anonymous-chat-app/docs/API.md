# Anonymous Chat API Documentation

## Base URL
`http://localhost:3000/api`

## Authentication
Currently no authentication required for basic functionality.

## Endpoints

### Groups

#### GET /api/groups
Get all active chat groups.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "group_name": "Fun Friday Group",
      "description": "Chat about weekend plans",
      "is_active": true,
      "created_at": "2023-01-01T00:00:00.000Z"
    }
  ]
}