# Anonymous Chat Application

A real-time anonymous chat application built with Node.js, Express, MySQL, and Socket.io.

## Features

- Real-time messaging
- Anonymous chat mode
- Multiple chat groups
- Typing indicators
- Online user tracking
- Rate limiting
- Secure authentication

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables: `cp .env.example .env`
4. Configure your database in `.env`
5. Set up database: `npm run db:setup`
6. Start the server: `npm run dev`

## API Endpoints

- `GET /api/groups` - Get all chat groups
- `GET /api/messages/:group` - Get messages for a group
- `POST /api/messages` - Send a new message

## Socket Events

- `joinGroup` - Join a chat group
- `newMessage` - Receive new messages
- `typing` - User is typing
- `stopTyping` - User stopped typing

## License

MIT