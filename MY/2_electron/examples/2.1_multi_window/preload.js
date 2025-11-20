const { contextBridge, ipcRenderer } = require('electron');

// Get window ID from command line arguments
const windowId = process.argv.find(arg => arg.startsWith('--window-id='))?.split('=')[1] || 'unknown';
const windowType = process.argv.find(arg => arg.startsWith('--window-type='))?.split('=')[1] || 'unknown';

console.log(`Preload: Window ${windowId} (${windowType}) initialized`);

// Expose IPC API to renderer
contextBridge.exposeInMainWorld('electronAPI', {
  // Window information
  getWindowId: () => windowId,
  getWindowType: () => windowType,

  // Send message to specific window
  sendToWindow: (targetWindowId, message) => {
    ipcRenderer.send('send-to-window', { targetWindowId, message });
  },

  // Broadcast message to all windows
  broadcastMessage: (message) => {
    ipcRenderer.send('broadcast-message', message);
  },

  // Create new window
  createWindow: (type, parentId) => {
    ipcRenderer.send('create-window', { type, parentId });
  },

  // Close window
  closeWindow: (windowId) => {
    ipcRenderer.send('close-window', { windowId });
  },

  // Get list of all windows
  getWindowList: () => ipcRenderer.invoke('get-window-list'),

  // Get window info
  getWindowInfo: (windowId) => ipcRenderer.invoke('get-window-info', { windowId }),

  // Listen for messages from other windows
  onMessageFromWindow: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('message-from-window', listener);
    return () => ipcRenderer.off('message-from-window', listener);
  },

  // Listen for broadcast messages
  onBroadcastReceived: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('broadcast-received', listener);
    return () => ipcRenderer.off('broadcast-received', listener);
  },

  // Listen for window list updates
  onWindowListUpdated: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('window-list-updated', listener);
    return () => ipcRenderer.off('window-list-updated', listener);
  },

  // Listen for window ID assignment
  onWindowIdAssigned: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('window-id-assigned', listener);
    return () => ipcRenderer.off('window-id-assigned', listener);
  },

  // Listen for window closed events
  onWindowClosed: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('window-closed', listener);
    return () => ipcRenderer.off('window-closed', listener);
  },

  // Listen for window created events
  onWindowCreated: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('window-created', listener);
    return () => ipcRenderer.off('window-created', listener);
  }
});
