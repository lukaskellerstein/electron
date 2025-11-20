const { contextBridge } = require('electron');
const EventEmitter = require('events');

// Create a shared event bus
const eventBus = new EventEmitter();

// Expose the event bus to the renderer via contextBridge
contextBridge.exposeInMainWorld('eventBus', {
  // Emit an event
  emit: (event, ...args) => {
    eventBus.emit(event, ...args);
  },

  // Listen to an event
  on: (event, callback) => {
    eventBus.on(event, callback);
    // Return unsubscribe function
    return () => eventBus.off(event, callback);
  },

  // Listen to an event once
  once: (event, callback) => {
    eventBus.once(event, callback);
  },

  // Remove listener
  off: (event, callback) => {
    eventBus.off(event, callback);
  },

  // Remove all listeners for an event
  removeAllListeners: (event) => {
    eventBus.removeAllListeners(event);
  },

  // Get listener count
  listenerCount: (event) => {
    return eventBus.listenerCount(event);
  }
});

console.log('Preload: EventBus exposed to renderer');
