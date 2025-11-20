const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

let mainWindow;
const windows = new Map();

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile("windows/main.html");

  windows.set(mainWindow.id, {
    window: mainWindow,
    type: "main",
    title: "Main Window",
  });

  mainWindow.on("closed", () => {
    windows.delete(mainWindow.id);
    mainWindow = null;
  });

  // Send window list update
  sendWindowListUpdate();
}

function sendWindowListUpdate() {
  const windowList = Array.from(windows.entries()).map(([id, data]) => ({
    id,
    type: data.type,
    title: data.title,
    isVisible: data.window.isVisible(),
    isMinimized: data.window.isMinimized(),
  }));

  // Send to all windows
  windows.forEach(({ window }) => {
    if (!window.isDestroyed()) {
      window.webContents.send("window-list-update", windowList);
    }
  });
}

// Create child window
ipcMain.handle("create-window", (event, options) => {
  const windowType = options.type || "child";

  // Prevent duplicate single-instance windows
  if (options.singleInstance) {
    const existing = Array.from(windows.values()).find(
      (w) => w.type === windowType
    );
    if (existing && !existing.window.isDestroyed()) {
      existing.window.focus();
      return { success: true, windowId: existing.window.id };
    }
  }

  const newWindow = new BrowserWindow({
    width: options.width || 600,
    height: options.height || 400,
    parent: options.modal ? mainWindow : null,
    modal: options.modal || false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  newWindow.loadFile(options.htmlFile);

  windows.set(newWindow.id, {
    window: newWindow,
    type: windowType,
    title: options.title || `Window ${newWindow.id}`,
  });

  newWindow.on("closed", () => {
    windows.delete(newWindow.id);
    sendWindowListUpdate();
  });

  // Send initial window ID to the new window
  newWindow.webContents.on("did-finish-load", () => {
    newWindow.webContents.send("window-id", newWindow.id);
  });

  sendWindowListUpdate();

  return { success: true, windowId: newWindow.id };
});

// Close window
ipcMain.handle("close-window", (event, windowId) => {
  const windowData = windows.get(windowId);
  if (windowData && !windowData.window.isDestroyed()) {
    windowData.window.close();
    return { success: true };
  }
  return { success: false };
});

// Focus window
ipcMain.handle("focus-window", (event, windowId) => {
  const windowData = windows.get(windowId);
  if (windowData && !windowData.window.isDestroyed()) {
    windowData.window.focus();
    return { success: true };
  }
  return { success: false };
});

// Send message to specific window
ipcMain.handle("send-to-window", (event, { windowId, channel, data }) => {
  const windowData = windows.get(windowId);
  if (windowData && !windowData.window.isDestroyed()) {
    windowData.window.webContents.send(channel, data);
    return { success: true };
  }
  return { success: false };
});

// Broadcast to all windows
ipcMain.handle("broadcast", (event, { channel, data }) => {
  windows.forEach(({ window }) => {
    if (!window.isDestroyed()) {
      window.webContents.send(channel, data);
    }
  });
  return { success: true };
});

// Get window list
ipcMain.handle("get-window-list", () => {
  return Array.from(windows.entries()).map(([id, data]) => ({
    id,
    type: data.type,
    title: data.title,
    isVisible: data.window.isVisible(),
    isMinimized: data.window.isMinimized(),
  }));
});

app.whenReady().then(createMainWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
});
