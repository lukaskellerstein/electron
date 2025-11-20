import React, { useEffect, useState, useRef } from 'react';
import { useApp } from '../contexts/AppContext';
import eventBus from '../utils/EventBus';

const MessageDisplay = () => {
  const { messages, globalState, setFilter } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Listen to Event Bus messages
  useEffect(() => {
    const unsubscribe = eventBus.on('send-message', (message) => {
      // Messages from event bus are already handled by App.jsx
      console.log('MessageDisplay received event:', message);
    });

    return unsubscribe;
  }, []);

  const filteredMessages = messages.filter(msg => {
    const matchesFilter = globalState.filter === 'all' || msg.type === globalState.filter;
    const matchesSearch = !searchTerm ||
      msg.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.source.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getMessageIcon = (type) => {
    const icons = {
      info: 'ℹ️',
      warning: '⚠️',
      error: '❌',
      success: '✅'
    };
    return icons[type] || 'ℹ️';
  };

  return (
    <div className="panel message-display">
      <h2>📨 Message Display</h2>
      <p className="subtitle">Showing {filteredMessages.length} of {messages.length} messages</p>

      <div className="filters">
        <div className="form-group">
          <input
            type="text"
            placeholder="🔍 Search messages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input"
          />
        </div>

        <div className="filter-buttons">
          <button
            className={`btn btn-sm ${globalState.filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`btn btn-sm ${globalState.filter === 'info' ? 'btn-info' : 'btn-secondary'}`}
            onClick={() => setFilter('info')}
          >
            ℹ️ Info
          </button>
          <button
            className={`btn btn-sm ${globalState.filter === 'warning' ? 'btn-warning' : 'btn-secondary'}`}
            onClick={() => setFilter('warning')}
          >
            ⚠️ Warning
          </button>
          <button
            className={`btn btn-sm ${globalState.filter === 'error' ? 'btn-error' : 'btn-secondary'}`}
            onClick={() => setFilter('error')}
          >
            ❌ Error
          </button>
          <button
            className={`btn btn-sm ${globalState.filter === 'success' ? 'btn-success' : 'btn-secondary'}`}
            onClick={() => setFilter('success')}
          >
            ✅ Success
          </button>
        </div>
      </div>

      <div className="messages-container">
        {filteredMessages.length === 0 ? (
          <div className="empty-state">
            <p>No messages to display</p>
            <p className="text-muted">Send a message to get started!</p>
          </div>
        ) : (
          filteredMessages.map(msg => (
            <div key={msg.id} className={`message message-${msg.type}`}>
              <div className="message-header">
                <span className="message-icon">{getMessageIcon(msg.type)}</span>
                <span className="message-source">{msg.source}</span>
                <span className="message-method">{msg.method}</span>
                <span className="message-time">
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <div className="message-content">{msg.content}</div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default MessageDisplay;
