# Node.js Server Setup

This project now includes a Node.js backend server that serves your React frontend and provides API endpoints.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Development Mode
For development with hot reload:
```bash
npm run dev:server
```

### 3. Production Mode
Build the React app and start the server:
```bash
npm run start
```

Or run the server directly (after building):
```bash
npm run server
```

## 📁 Project Structure

```
├── server.js          # Main server file
├── config.js          # Server configuration
├── routes/
│   └── api.js         # API routes
├── src/               # React frontend
└── dist/              # Built React app (generated)
```

## 🔌 Available Scripts

- `npm run dev` - Start Vite dev server (frontend only)
- `npm run dev:server` - Start Node.js server with nodemon (backend only)
- `npm run server` - Start Node.js server
- `npm run start` - Build React app and start production server
- `npm run build` - Build React app for production

## 🌐 API Endpoints

### Health Check
- `GET /api/health` - Server health status

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create a new user
- `GET /api/users/:id` - Get user by ID

## 🔧 Configuration

The server configuration is in `config.js`. You can customize:
- Port number
- Environment settings
- Database configuration (when you add a database)
- JWT settings (when you add authentication)

## 📝 Example API Usage

### Get all users
```bash
curl http://localhost:3001/api/users
```

### Create a new user
```bash
curl -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com"}'
```

### Health check
```bash
curl http://localhost:3001/api/health
```

## 🛠️ Next Steps

1. **Add a Database**: Connect MongoDB, PostgreSQL, or your preferred database
2. **Authentication**: Add JWT or session-based authentication
3. **Validation**: Add input validation middleware
4. **Error Handling**: Enhance error handling and logging
5. **Testing**: Add unit and integration tests

## 🔒 Environment Variables

Create a `.env` file in the root directory:
```
PORT=3001
NODE_ENV=development
# Add other environment variables as needed
```

## 🚨 Important Notes

- The server serves the React app from the `dist` directory
- Make sure to run `npm run build` before starting the production server
- The server runs on port 3001 by default
- CORS is enabled for development
- All non-API routes serve the React app (for client-side routing) 