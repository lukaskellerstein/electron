import React from 'react';
import { useApp } from '../contexts/AppContext';
import eventBus from '../utils/EventBus';

const ControlPanel = () => {
  const { clearMessages, updateGlobalState } = useApp();

  const handleContextMessage = () => {
    eventBus.emit('send-message', {
      type: 'info',
      source: 'Control Panel',
      content: 'Message sent via Context API',
      method: 'Context API'
    });
  };

  const handleEventBusMessage = () => {
    eventBus.emit('send-message', {
      type: 'warning',
      source: 'Control Panel',
      content: 'Message sent via Event Bus',
      method: 'Event Bus'
    });
  };

  const handleNotification = (type) => {
    eventBus.emit('notification', {
      type,
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} Notification`,
      message: `This is a ${type} notification triggered from Control Panel`
    });
  };

  const handleBroadcast = () => {
    const message = {
      type: 'success',
      source: 'Control Panel',
      content: 'Broadcast message to all components!',
      method: 'Broadcast'
    };

    // Send via both Context and EventBus
    eventBus.emit('send-message', message);
    eventBus.emit('broadcast', message);
    eventBus.emit('notification', {
      type: 'success',
      title: 'Broadcast Sent',
      message: 'Message broadcasted to all listeners'
    });
  };

  return (
    <div className="panel control-panel">
      <h2>🎮 Control Panel</h2>
      <p className="subtitle">Trigger different communication patterns</p>

      <div className="button-grid">
        <div className="button-section">
          <h3>Context API</h3>
          <button className="btn btn-primary" onClick={handleContextMessage}>
            📨 Send via Context
          </button>
        </div>

        <div className="button-section">
          <h3>Event Bus</h3>
          <button className="btn btn-warning" onClick={handleEventBusMessage}>
            📡 Send via Event Bus
          </button>
        </div>

        <div className="button-section">
          <h3>Notifications</h3>
          <div className="button-row">
            <button className="btn btn-info btn-sm" onClick={() => handleNotification('info')}>
              ℹ️ Info
            </button>
            <button className="btn btn-warning btn-sm" onClick={() => handleNotification('warning')}>
              ⚠️ Warning
            </button>
            <button className="btn btn-error btn-sm" onClick={() => handleNotification('error')}>
              ❌ Error
            </button>
            <button className="btn btn-success btn-sm" onClick={() => handleNotification('success')}>
              ✅ Success
            </button>
          </div>
        </div>

        <div className="button-section">
          <h3>Special Actions</h3>
          <div className="button-row">
            <button className="btn btn-success" onClick={handleBroadcast}>
              📢 Broadcast
            </button>
            <button className="btn btn-secondary" onClick={clearMessages}>
              🗑️ Clear All
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
