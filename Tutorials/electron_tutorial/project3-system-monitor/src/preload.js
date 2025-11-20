const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  onSystemUpdate: (callback) => {
    ipcRenderer.on("system-update", (event, data) => callback(data));
  },
});
