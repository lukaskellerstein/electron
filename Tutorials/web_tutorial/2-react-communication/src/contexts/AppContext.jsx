import React, { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [globalState, setGlobalState] = useState({
    messageCount: 0,
    notificationCount: 0,
    filter: 'all'
  });

  // Add a new message
  const addMessage = useCallback((message) => {
    const newMessage = {
      id: Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      ...message
    };

    setMessages(prev => [...prev, newMessage]);
    setGlobalState(prev => ({
      ...prev,
      messageCount: prev.messageCount + 1
    }));

    return newMessage;
  }, []);

  // Remove a message
  const removeMessage = useCallback((id) => {
    setMessages(prev => prev.filter(msg => msg.id !== id));
  }, []);

  // Clear all messages
  const clearMessages = useCallback(() => {
    setMessages([]);
    setGlobalState(prev => ({
      ...prev,
      messageCount: 0
    }));
  }, []);

  // Add a notification
  const addNotification = useCallback((notification) => {
    const newNotification = {
      id: Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      ...notification
    };

    setNotifications(prev => [...prev, newNotification]);
    setGlobalState(prev => ({
      ...prev,
      notificationCount: prev.notificationCount + 1
    }));

    // Auto-remove notification after duration
    if (notification.duration !== Infinity) {
      const duration = notification.duration || 3000;
      setTimeout(() => {
        removeNotification(newNotification.id);
      }, duration);
    }

    return newNotification;
  }, []);

  // Remove a notification
  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  }, []);

  // Update global state
  const updateGlobalState = useCallback((updates) => {
    setGlobalState(prev => ({
      ...prev,
      ...updates
    }));
  }, []);

  // Set filter
  const setFilter = useCallback((filter) => {
    setGlobalState(prev => ({
      ...prev,
      filter
    }));
  }, []);

  const value = {
    // State
    messages,
    notifications,
    globalState,

    // Actions
    addMessage,
    removeMessage,
    clearMessages,
    addNotification,
    removeNotification,
    updateGlobalState,
    setFilter
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
