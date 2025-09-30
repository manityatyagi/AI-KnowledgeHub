import { io } from 'socket.io-client';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';
let socket;
let connectionAttempts = 0;
const MAX_RECONNECTION_ATTEMPTS = 5;

const connectionEvents = {
  listeners: {},
  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  },
  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  },
  off(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }
};

export const initSocket = () => {
  if (!socket) {
    try {
      socket = io(SOCKET_URL, {
        transports: ['websocket'],
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: MAX_RECONNECTION_ATTEMPTS,
        reconnectionDelay: 1000,
        timeout: 10000 
      });

      socket.on('connect', () => {
        console.log('Socket connected:', socket.id);
        connectionAttempts = 0;
        connectionEvents.emit('status', { connected: true, error: null });
      });

      socket.on('disconnect', (reason) => {
        console.log('Socket disconnected:', reason);
        connectionEvents.emit('status', { connected: false, error: reason });
      });

      socket.on('connect_error', (error) => {
        connectionAttempts++;
        console.error(`Socket connection error (${connectionAttempts}/${MAX_RECONNECTION_ATTEMPTS}):`, error.message);
        connectionEvents.emit('status', { 
          connected: false, 
          error: error.message,
          attempts: connectionAttempts,
          maxAttempts: MAX_RECONNECTION_ATTEMPTS
        });
        
        if (connectionAttempts >= MAX_RECONNECTION_ATTEMPTS) {
          console.error('Max reconnection attempts reached. Stopping reconnection.');
          socket.disconnect();
          connectionEvents.emit('maxRetriesExceeded', { error: error.message });
        }
      });
    } catch (error) {
      console.error('Failed to initialize socket:', error);
      connectionEvents.emit('status', { connected: false, error: error.message });
      return null;
    }
  }
  return socket;
};
export const getSocket = () => {
  if (!socket) {
    return initSocket();
  }
  return socket;
};

export const onConnectionStatus = (callback) => {
  connectionEvents.on('status', callback);
  return () => connectionEvents.off('status', callback);
};

export const onMaxRetriesExceeded = (callback) => {
  connectionEvents.on('maxRetriesExceeded', callback);
  return () => connectionEvents.off('maxRetriesExceeded', callback);
};

export const isSocketConnected = () => {
  return socket?.connected || false;
}

export const reconnectSocket = () => {
  if (socket && !socket.connected) {
    connectionAttempts = 0;
    socket.connect();
    return true;
  }
  return false;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const sendChatMessage = (message, userId) => {
  const socket = getSocket();
  socket.emit('chat message', {
    content: message,
    userId,
    timestamp: new Date().toISOString(),
  });
};

export const subscribeToChatMessages = (callback) => {
  const socket = getSocket();
  socket.on('chat message', callback);

  return () => {
    socket.off('chat message', callback);
  };
};

export default {
  initSocket,
  getSocket,
  disconnectSocket,
  sendChatMessage,
  subscribeToChatMessages,
  onConnectionStatus,
  onMaxRetriesExceeded,
  isSocketConnected,
  reconnectSocket
};