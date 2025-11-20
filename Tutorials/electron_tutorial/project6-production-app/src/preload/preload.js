const { contextBridge, ipcRenderer } = require("electron");

// Expose protected methods
contextBridge.exposeInMainWorld("electronAPI", {
  // App info
  getAppInfo: () => ipcRenderer.invoke("get-app-info"),
  quitApp: () => ipcRenderer.invoke("quit-app"),

  // Update events
  onUpdateStatus: (callback) => {
    ipcRenderer.on("update-status", (event, status) => callback(status));
  },
  checkForUpdates: (callback) => {
    ipcRenderer.on("check-for-updates", callback);
  },

  // Menu events
  onMenuNew: (callback) => ipcRenderer.on("menu-new", callback),
  onMenuOpen: (callback) => ipcRenderer.on("menu-open", callback),
  onMenuSave: (callback) => ipcRenderer.on("menu-save", callback),
  onShowAbout: (callback) => ipcRenderer.on("show-about", callback),
});
