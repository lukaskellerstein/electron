const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  // Window management
  createWindow: (options) => ipcRenderer.invoke("create-window", options),
  closeWindow: (windowId) => ipcRenderer.invoke("close-window", windowId),
  focusWindow: (windowId) => ipcRenderer.invoke("focus-window", windowId),
  getWindowList: () => ipcRenderer.invoke("get-window-list"),

  // Inter-window communication
  sendToWindow: (windowId, channel, data) =>
    ipcRenderer.invoke("send-to-window", { windowId, channel, data }),
  broadcast: (channel, data) => ipcRenderer.invoke("broadcast", { channel, data }),

  // Event listeners
  onWindowListUpdate: (callback) =>
    ipcRenderer.on("window-list-update", (event, data) => callback(data)),
  onWindowId: (callback) =>
    ipcRenderer.on("window-id", (event, id) => callback(id)),
  onMessage: (callback) =>
    ipcRenderer.on("message", (event, data) => callback(data)),
});
