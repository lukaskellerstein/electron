import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import eventBus from '../utils/EventBus';

const MessageSender = () => {
  const { addMessage } = useApp();
  const [text, setText] = useState('');
  const [messageType, setMessageType] = useState('info');
  const [method, setMethod] = useState('context');

  const handleSend = () => {
    if (!text.trim()) {
      eventBus.emit('notification', {
        type: 'warning',
        title: 'Empty Message',
        message: 'Please enter a message'
      });
      return;
    }

    const message = {
      type: messageType,
      source: 'Message Sender',
      content: text,
      method: method === 'context' ? 'Context API' : 'Event Bus'
    };

    if (method === 'context') {
      // Send via Context API
      addMessage(message);
    } else {
      // Send via Event Bus
      eventBus.emit('send-message', message);
    }

    setText('');

    eventBus.emit('notification', {
      type: 'success',
      title: 'Message Sent',
      message: `Sent via ${message.method}`
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="panel message-sender">
      <h2>📝 Message Sender</h2>
      <p className="subtitle">Send messages using different communication methods</p>

      <div className="form-group">
        <label>Communication Method:</label>
        <div className="radio-group">
          <label className="radio-label">
            <input
              type="radio"
              value="context"
              checked={method === 'context'}
              onChange={(e) => setMethod(e.target.value)}
            />
            <span>Context API</span>
          </label>
          <label className="radio-label">
            <input
              type="radio"
              value="eventbus"
              checked={method === 'eventbus'}
              onChange={(e) => setMethod(e.target.value)}
            />
            <span>Event Bus</span>
          </label>
        </div>
      </div>

      <div className="form-group">
        <label>Message Type:</label>
        <select
          value={messageType}
          onChange={(e) => setMessageType(e.target.value)}
          className="select"
        >
          <option value="info">ℹ️ Info</option>
          <option value="warning">⚠️ Warning</option>
          <option value="error">❌ Error</option>
          <option value="success">✅ Success</option>
        </select>
      </div>

      <div className="form-group">
        <label>Message:</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message here..."
          rows="3"
          className="textarea"
        />
      </div>

      <button className="btn btn-primary btn-block" onClick={handleSend}>
        📤 Send Message
      </button>
    </div>
  );
};

export default MessageSender;
