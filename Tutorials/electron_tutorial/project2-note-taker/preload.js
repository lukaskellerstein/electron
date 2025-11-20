const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  saveNote: (note) => ipcRenderer.invoke("save-note", note),
  loadNote: () => ipcRenderer.invoke("load-note"),
  getAppPath: () => ipcRenderer.invoke("get-app-path"),

  // Listen for menu events
  onNewNote: (callback) => ipcRenderer.on("new-note", callback),
  onSaveNote: (callback) => ipcRenderer.on("save-note", callback),
});
