const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  readDirectory: (dirPath) => ipcRenderer.invoke("read-directory", dirPath),
  getHomeDir: () => ipcRenderer.invoke("get-home-dir"),
  openFile: (filePath) => ipcRenderer.invoke("open-file", filePath),
  openInExplorer: (filePath) => ipcRenderer.invoke("open-in-explorer", filePath),
  deleteFile: (filePath) => ipcRenderer.invoke("delete-file", filePath),
  copyFile: (sourcePath, destPath) =>
    ipcRenderer.invoke("copy-file", { sourcePath, destPath }),
  createFolder: (folderPath) => ipcRenderer.invoke("create-folder", folderPath),
  renameItem: (oldPath, newPath) =>
    ipcRenderer.invoke("rename-item", { oldPath, newPath }),
  getFileStats: (filePath) => ipcRenderer.invoke("get-file-stats", filePath),
});
