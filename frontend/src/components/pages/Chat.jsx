import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import axios from '../../api/axios';
import { initSocket, subscribeToChatMessages, sendChatMessage, disconnectSocket } from '../../api/socket';

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const user = useSelector(state => state.auth.user);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchMessages();
     const socket = initSocket();
     const unsubscribe = subscribeToChatMessages((message) => {
      if (message.sender !== 'user') {
        setMessages(prev => [...prev, message]);
      }
    }); 
    return () => {
      unsubscribe();
      disconnectSocket();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('/ai-chat/messages');
      setMessages(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load messages. Please try again.');
      console.error('Error fetching messages:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    const tempMessage = {
      _id: Date.now().toString(),
      content: newMessage,
      sender: 'user',
      createdAt: new Date().toISOString(),
      isTemp: true
    };
    setMessages(prev => [...prev, tempMessage]);
    setNewMessage('');
    
    try {
       sendChatMessage(newMessage, user?.id);
      
       const response = await axios.post('/ai-chat/send', { content: newMessage });
      setMessages(prev => prev.filter(msg => !msg.isTemp).concat(response.data));
    } catch (err) {
      setError('Failed to send message. Please try again.');
      console.error('Error sending message:', err);
      setMessages(prev => prev.filter(msg => !msg.isTemp));
    }
  };

  return (
    <div className="chat-container">
      <header className="chat-header">
        <h1>AI Assistant</h1>
        <p>Ask questions about your documents and get intelligent answers</p>
      </header>

      {error && <div className="error-message">{error}</div>}

      <div className="messages-container">
        {isLoading && messages.length === 0 ? (
          <div className="loading">Loading conversation...</div>
        ) : messages.length === 0 ? (
          <div className="empty-state">
            <p>No messages yet. Start a conversation with the AI assistant!</p>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map(message => (
              <div 
                key={message._id} 
                className={`message ${message.sender === 'user' ? 'user-message' : 'ai-message'}`}
              >
                <div className="message-content">{message.content}</div>
                <div className="message-meta">
                  <span className="message-time">
                    {new Date(message.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <form className="message-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message here..."
          disabled={isLoading}
        />
        <button 
          type="submit" 
          disabled={!newMessage.trim() || isLoading}
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default Chat;