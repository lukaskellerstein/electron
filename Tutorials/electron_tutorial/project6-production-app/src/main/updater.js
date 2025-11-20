const { autoUpdater } = require("electron-updater");
const { dialog } = require("electron");

let updateCheckInterval;

function setupAutoUpdater(mainWindow) {
  // Configure auto-updater
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;

  // Check for updates every hour
  updateCheckInterval = setInterval(() => {
    checkForUpdates(mainWindow);
  }, 60 * 60 * 1000);

  // Initial check
  setTimeout(() => {
    checkForUpdates(mainWindow);
  }, 5000);

  // Update events
  autoUpdater.on("checking-for-update", () => {
    sendStatusToWindow(mainWindow, "Checking for updates...");
  });

  autoUpdater.on("update-available", (info) => {
    sendStatusToWindow(mainWindow, "Update available");

    dialog
      .showMessageBox(mainWindow, {
        type: "info",
        title: "Update Available",
        message: `Version ${info.version} is available. Would you like to download it now?`,
        buttons: ["Download", "Later"],
        defaultId: 0,
      })
      .then((result) => {
        if (result.response === 0) {
          autoUpdater.downloadUpdate();
        }
      });
  });

  autoUpdater.on("update-not-available", () => {
    sendStatusToWindow(mainWindow, "App is up to date");
  });

  autoUpdater.on("error", (error) => {
    sendStatusToWindow(mainWindow, `Update error: ${error.message}`);
  });

  autoUpdater.on("download-progress", (progressObj) => {
    const message = `Download speed: ${
      progressObj.bytesPerSecond
    } - Downloaded ${progressObj.percent.toFixed(2)}%`;
    sendStatusToWindow(mainWindow, message);

    mainWindow.setProgressBar(progressObj.percent / 100);
  });

  autoUpdater.on("update-downloaded", (info) => {
    mainWindow.setProgressBar(-1);
    sendStatusToWindow(mainWindow, "Update downloaded");

    dialog
      .showMessageBox(mainWindow, {
        type: "info",
        title: "Update Ready",
        message:
          "Update downloaded. The application will restart to install the update.",
        buttons: ["Restart Now", "Later"],
        defaultId: 0,
      })
      .then((result) => {
        if (result.response === 0) {
          setImmediate(() => autoUpdater.quitAndInstall());
        }
      });
  });
}

function checkForUpdates(mainWindow) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    autoUpdater.checkForUpdates();
  }
}

function sendStatusToWindow(mainWindow, text) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("update-status", text);
  }
}

function cleanup() {
  if (updateCheckInterval) {
    clearInterval(updateCheckInterval);
  }
}

module.exports = { setupAutoUpdater, checkForUpdates, cleanup };
