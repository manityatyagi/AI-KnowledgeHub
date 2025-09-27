import React, { useState, useEffect } from 'react';
import { onConnectionStatus, onMaxRetriesExceeded, reconnectSocket } from '../api/socket';
import '../../SocketStatus.css';

const SocketStatus = () => {
  const [status, setStatus] = useState({ connected: false, error: null, attempts: 0, maxAttempts: 5 });
  const [showStatus, setShowStatus] = useState(false);

  useEffect(() => {
    const unsubscribeStatus = onConnectionStatus(setStatus);
    const unsubscribeMaxRetries = onMaxRetriesExceeded((data) => {
      setStatus(prev => ({ ...prev, error: data.error }));
      setShowStatus(true); 
    });
    
    return () => {
      unsubscribeStatus();
      unsubscribeMaxRetries();
    };
  }, []);

  useEffect(() => {
    if (status.error) {
      setShowStatus(true);
    } else if (status.connected) {
      setShowStatus(true);
      const timer = setTimeout(() => setShowStatus(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [status.connected, status.error]);

  if (!showStatus) return null;

  const handleReconnect = () => {
    reconnectSocket();
  };

  return (
    <div className={`socket-status ${status.connected ? 'connected' : 'disconnected'}`}>
      {status.connected ? (
        <div className="status-content success">
          <span className="status-icon">✓</span>
          <span className="status-text">Connected to server</span>
        </div>
      ) : (
        <div className="status-content error">
          <span className="status-icon">!</span>
          <span className="status-text">
            {status.error ? `Connection error: ${status.error}` : 'Disconnected'}
            {status.attempts > 0 && ` (Attempt ${status.attempts}/${status.maxAttempts})`}
          </span>
          <button onClick={handleReconnect} className="reconnect-button">
            Reconnect
          </button>
        </div>
      )}
    </div>
  );
};

export default SocketStatus;