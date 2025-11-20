const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Send message to main process
  sendMessage: (channel, data) => {
    const validChannels = ['get-app-info', 'save-file', 'open-file'];
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },

  // Receive message from main process
  onMessage: (channel, callback) => {
    const validChannels = ['app-info-reply', 'file-saved', 'file-opened'];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (event, ...args) => callback(...args));
    }
  },

  // Invoke (request-response pattern)
  invoke: (channel, data) => {
    const validChannels = ['get-system-info', 'read-file', 'write-file'];
    if (validChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, data);
    }
  },

  // Remove listener
  removeListener: (channel, callback) => {
    const validChannels = ['app-info-reply', 'file-saved', 'file-opened'];
    if (validChannels.includes(channel)) {
      ipcRenderer.removeListener(channel, callback);
    }
  },
});
