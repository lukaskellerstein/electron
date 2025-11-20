import React, { useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import eventBus from '../utils/EventBus';

const NotificationToast = () => {
  const { notifications, addNotification, removeNotification } = useApp();

  useEffect(() => {
    const unsubscribe = eventBus.on('notification', (notification) => {
      addNotification(notification);
    });

    return unsubscribe;
  }, [addNotification]);

  const getNotificationIcon = (type) => {
    const icons = {
      info: 'ℹ️',
      warning: '⚠️',
      error: '❌',
      success: '✅'
    };
    return icons[type] || 'ℹ️';
  };

  return (
    <div className="notification-container">
      {notifications.map(notification => (
        <div
          key={notification.id}
          className={`notification notification-${notification.type}`}
        >
          <div className="notification-content">
            <span className="notification-icon">
              {getNotificationIcon(notification.type)}
            </span>
            <div className="notification-text">
              <div className="notification-title">{notification.title}</div>
              <div className="notification-message">{notification.message}</div>
            </div>
          </div>
          <button
            className="notification-close"
            onClick={() => removeNotification(notification.id)}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationToast;
