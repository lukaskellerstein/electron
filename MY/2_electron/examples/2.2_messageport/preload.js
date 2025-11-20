const { contextBridge, ipcRenderer } = require('electron');

const windowId = process.argv.find(arg => arg.startsWith('--window-id='))?.split('=')[1] || 'unknown';
const windowType = process.argv.find(arg => arg.startsWith('--window-type='))?.split('=')[1] || 'unknown';

// Store active MessagePort connections
const connections = new Map();

contextBridge.exposeInMainWorld('electronAPI', {
  // Window info
  getWindowId: () => windowId,
  getWindowType: () => windowType,

  // Window management
  createWindow: (type) => ipcRenderer.send('create-window', { type }),
  getWindowList: () => ipcRenderer.invoke('get-window-list'),

  // Request direct MessagePort channel
  requestDirectChannel: (targetWindowId) => {
    ipcRenderer.send('request-direct-channel', { targetWindowId });
  },

  // Traditional relay for comparison
  sendViaRelay: (targetWindowId, message) => {
    ipcRenderer.send('send-via-relay', { targetWindowId, message });
  },

  // Listen for window ID assignment
  onWindowIdAssigned: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('window-id-assigned', listener);
    return () => ipcRenderer.off('window-id-assigned', listener);
  },

  // Listen for window list updates
  onWindowListUpdated: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('window-list-updated', listener);
    return () => ipcRenderer.off('window-list-updated', listener);
  },

  // Listen for MessagePort channel ready
  onDirectChannelReady: (callback) => {
    const listener = (event) => {
      const [port] = event.ports;
      const { peerId } = event.data;

      // Store the port connection
      connections.set(peerId, port);

      // Set up message listener on the port
      port.onmessage = (messageEvent) => {
        callback({
          type: 'message',
          peerId,
          data: messageEvent.data
        });
      };

      port.start();

      // Notify that channel is ready
      callback({
        type: 'connected',
        peerId
      });
    };

    ipcRenderer.on('direct-channel-ready', listener);
    return () => ipcRenderer.off('direct-channel-ready', listener);
  },

  // Send message via MessagePort
  sendViaMessagePort: (peerId, message) => {
    const port = connections.get(peerId);
    if (port) {
      port.postMessage(message);
      return true;
    }
    return false;
  },

  // Listen for relay messages
  onMessageViaRelay: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('message-via-relay', listener);
    return () => ipcRenderer.off('message-via-relay', listener);
  },

  // Get active connections
  getActiveConnections: () => Array.from(connections.keys())
});

console.log(`Preload: Window ${windowId} (${windowType}) initialized`);
