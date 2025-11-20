// Preload script for Example 1
// This file will be expanded in Example 2 with IPC communication
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Will be populated in Example 2
});
