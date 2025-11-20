const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // AI Service APIs
  checkAIServiceHealth: () => ipcRenderer.invoke('ai-service-health'),
  initializeAIService: (apiKey) => ipcRenderer.invoke('ai-service-initialize', apiKey),
});

// Expose fetch for API calls (already available in renderer, but explicit)
contextBridge.exposeInMainWorld('apiEndpoint', {
  baseUrl: 'http://localhost:3001',
});
