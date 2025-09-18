# AI-KnowledgeHub

A modern web application that combines document management with AI-powered chat capabilities, built with React, Node.js, Express, MongoDB, and Socket.io for real-time communication.

## Features

- User authentication (register, login, profile management)
- Document management (upload, view, delete)
- AI-powered chat interface
- Real-time messaging with Socket.io
- Workspace organization
- Responsive design
- Connection status monitoring
- Automatic reconnection handling

## Tech Stack

### Frontend
- React with Vite
- Redux for state management
- Axios for API requests
- Socket.io-client for real-time communication
- TailwindCSS for styling

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- Socket.io for WebSocket communication
- Multer for file uploads

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory with the following variables:
   ```
   PORT=5500
   MONGODB_URI=mongodb://localhost:27017/ai-document-assistant
   FRONTEND_URL=http://localhost:5173
   JWT_SECRET=your_jwt_secret_key_here
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the frontend directory with the following variables:
   ```
   VITE_API_URL=http://localhost:5500/api
   VITE_SOCKET_URL=http://localhost:5500
   ```

4. Start the frontend development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:5173`

## Deployment Guide

### Backend Deployment

1. **Prepare for Production**
   - Update the `.env` file with production values
   - Ensure MongoDB connection string points to your production database
   - Set appropriate JWT secrets and other sensitive information

2. **Deploy to a Cloud Provider**
   - **Heroku**:
     ```bash
     heroku create your-app-name
     git subtree push --prefix backend heroku main
     ```
   - **Railway**:
     - Connect your GitHub repository
     - Set the root directory to `/backend`
     - Configure environment variables

   - **Digital Ocean/AWS/GCP**:
     - Set up a Node.js environment
     - Clone the repository
     - Install dependencies with `npm install`
     - Start the server with `npm start`

### Frontend Deployment

1. **Build the Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy the Build**
   - **Netlify**:
     - Connect your GitHub repository
     - Set build command to `cd frontend && npm run build`
     - Set publish directory to `frontend/dist`

   - **Vercel**:
     - Import your GitHub repository
     - Set the root directory to `/frontend`
     - Vercel will automatically detect Vite and set up the build

   - **GitHub Pages/Firebase/S3**:
     - Upload the contents of the `frontend/dist` directory

3. **Environment Configuration**
   - Update the production frontend with the correct backend API URL
   - Configure CORS on the backend to allow requests from your frontend domain

## Socket.io Implementation

### Backend Setup

The Socket.io server is initialized in `server.js`:

```javascript
// Create HTTP server and Socket.io instance
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Socket.io connection handler
io.on("connection", (socket) => {
  console.log("User connected: ", socket.id);
  
  socket.on("chat message", (msg) => {
    console.log("Message:", msg);
    io.emit("chat message", msg);
  });   
  
  socket.on("disconnect", () => {
    console.log("User disconnected:" , socket.id);
  });
});

// Make io accessible to other modules
app.set('io', io);
```

### Frontend Integration

The Socket.io client is implemented in `frontend/src/api/socket.js`:

```javascript
import { io } from 'socket.io-client';

// Initialize Socket.io connection
export const initSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true
    });
  }
  return socket;
};

// Send a chat message
export const sendChatMessage = (message, userId) => {
  const socket = getSocket();
  socket.emit('chat message', {
    content: message,
    userId,
    timestamp: new Date().toISOString(),
  });
};

// Subscribe to chat messages
export const subscribeToChatMessages = (callback) => {
  const socket = getSocket();
  socket.on('chat message', callback);
  return () => socket.off('chat message', callback);
};
```

### Usage in Components

In the Chat component (`frontend/src/pages/Chat.jsx`), Socket.io is used for real-time messaging:

```javascript
useEffect(() => {
  const socket = initSocket();
  const unsubscribe = subscribeToChatMessages((message) => {
    if (message.sender !== 'user') {
      setMessages(prev => [...prev, message]);
    }
  });
  
  // Cleanup on component unmount
  return () => {
    unsubscribe();
    disconnectSocket();
  };
}, []);

// Send message via Socket.io
sendChatMessage(newMessage, user?.id);
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Installation

1. Clone the repository
2. Install backend dependencies:
   ```
   cd backend
   npm install
   ```
3. Install frontend dependencies:
   ```
   cd frontend
   npm install
   ```
4. Create a `.env` file in the backend directory with:
   ```
   PORT=5500
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   FRONTEND_URL=http://localhost:5173
   ```
5. Create a `.env` file in the frontend directory with:
   ```
   VITE_API_BASE_URL=http://localhost:5500/api
   VITE_SOCKET_URL=http://localhost:5500
   ```

### Running the Application

1. Start the backend server:
   ```
   cd backend
   npm run dev
   ```
2. Start the frontend development server:
   ```
   cd frontend
   npm run dev
   ```
3. Open your browser and navigate to `http://localhost:5173`