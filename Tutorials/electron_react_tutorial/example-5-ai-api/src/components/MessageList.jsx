import React from 'react';
import './MessageList.css';

export function MessageList({ messages, streamingText }) {
  return (
    <div className="message-list">
      {messages.map((msg, index) => (
        <div key={index} className={`message ${msg.role}`}>
          <div className="message-role">
            {msg.role === 'user' ? 'You' : 'Claude'}
          </div>
          <div className="message-content">
            {msg.content}
          </div>
        </div>
      ))}

      {streamingText && (
        <div className="message assistant streaming">
          <div className="message-role">Claude</div>
          <div className="message-content">
            {streamingText}
            <span className="cursor">▊</span>
          </div>
        </div>
      )}
    </div>
  );
}
