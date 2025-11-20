const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { setupAutoUpdater } = require("./updater");
const { createMenu } = require("./menu");

let mainWindow;
let isQuitting = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    backgroundColor: "#ffffff",
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
    // Platform-specific settings
    ...(process.platform === "darwin"
      ? {
          titleBarStyle: "hiddenInset",
        }
      : {}),
    ...(process.platform === "win32"
      ? {
          frame: true,
        }
      : {}),
  });

  // Load the app
  mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));

  // Show window when ready
  mainWindow.once("ready-to-show", () => {
    mainWindow.show();

    // Check for updates after window is shown
    if (!isDev()) {
      setupAutoUpdater(mainWindow);
    }
  });

  // Handle window close
  mainWindow.on("close", (event) => {
    if (!isQuitting && process.platform === "darwin") {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  // Create application menu
  createMenu(mainWindow);

  // Open DevTools in development
  if (isDev()) {
    mainWindow.webContents.openDevTools();
  }
}

function isDev() {
  return (
    process.env.NODE_ENV === "development" ||
    process.defaultApp ||
    /[\\/]electron-prebuilt[\\/]/.test(process.execPath) ||
    /[\\/]electron[\\/]/.test(process.execPath)
  );
}

// App lifecycle
app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else if (mainWindow) {
      mainWindow.show();
    }
  });
});

app.on("before-quit", () => {
  isQuitting = true;
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// IPC Handlers
ipcMain.handle("get-app-info", () => {
  return {
    name: app.getName(),
    version: app.getVersion(),
    platform: process.platform,
    arch: process.arch,
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
  };
});

ipcMain.handle("quit-app", () => {
  isQuitting = true;
  app.quit();
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  // In production, you might want to log this to a service
});
