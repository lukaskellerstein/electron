const { contextBridge, ipcRenderer } = require('electron');

// Expose IPC API safely via contextBridge
contextBridge.exposeInMainWorld('electronAPI', {
  // ============================================================
  // Pattern 1: invoke/handle (Request-Response) - Returns Promise
  // ============================================================

  // App info
  getAppVersion: () => ipcRenderer.invoke('app:get-version'),
  getAppName: () => ipcRenderer.invoke('app:get-name'),
  getAppPath: (name) => ipcRenderer.invoke('app:get-path', name),

  // Dialogs
  openFileDialog: () => ipcRenderer.invoke('dialog:open-file'),
  saveFileDialog: () => ipcRenderer.invoke('dialog:save-file'),

  // File operations
  readFile: (filePath) => ipcRenderer.invoke('file:read', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('file:write', filePath, content),
  getFileInfo: (filePath) => ipcRenderer.invoke('file:get-info', filePath),
  deleteFile: (filePath) => ipcRenderer.invoke('file:delete', filePath),

  // ============================================================
  // Pattern 2: send/on (Fire-and-Forget) - No return value
  // ============================================================

  // Logging
  logEvent: (data) => ipcRenderer.send('log:event', data),

  // Notifications
  showNotification: (title, body) => ipcRenderer.send('notification:show', { title, body }),

  // Long operations
  startLongOperation: () => ipcRenderer.send('operation:start-long'),
  cancelOperation: () => ipcRenderer.send('operation:cancel'),

  // ============================================================
  // Main → Renderer (Listen to events from Main)
  // ============================================================

  // Listen to progress updates
  onProgress: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('operation:progress', listener);
    // Return unsubscribe function
    return () => ipcRenderer.off('operation:progress', listener);
  },

  // Listen to operation complete
  onOperationComplete: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('operation:complete', listener);
    return () => ipcRenderer.off('operation:complete', listener);
  },

  // Listen to operation cancelled
  onOperationCancelled: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('operation:cancelled', listener);
    return () => ipcRenderer.off('operation:cancelled', listener);
  },

  // Listen to status updates
  onStatusUpdate: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('status:update', listener);
    return () => ipcRenderer.off('status:update', listener);
  }
});

console.log('Preload: IPC API exposed to renderer');
