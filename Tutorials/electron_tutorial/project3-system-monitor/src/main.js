const {
  app,
  BrowserWindow,
  ipcMain,
  Tray,
  Menu,
  nativeImage,
} = require("electron");
const os = require("os");
const path = require("path");

let mainWindow;
let tray;
let updateInterval;

function getSystemInfo() {
  const cpus = os.cpus();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;

  // Calculate CPU usage
  const cpuUsage = cpus.reduce((acc, cpu) => {
    const total = Object.values(cpu.times).reduce((a, b) => a + b, 0);
    const idle = cpu.times.idle;
    return acc + ((total - idle) / total) * 100;
  }, 0) / cpus.length;

  return {
    cpuUsage: cpuUsage.toFixed(1),
    cpuCount: cpus.length,
    cpuModel: cpus[0].model,
    totalMemory: (totalMem / 1024 / 1024 / 1024).toFixed(2), // GB
    usedMemory: (usedMem / 1024 / 1024 / 1024).toFixed(2),
    freeMemory: (freeMem / 1024 / 1024 / 1024).toFixed(2),
    memoryUsage: ((usedMem / totalMem) * 100).toFixed(1),
    platform: os.platform(),
    uptime: os.uptime(),
    hostname: os.hostname(),
    arch: os.arch(),
  };
}

function startMonitoring() {
  updateInterval = setInterval(() => {
    const systemInfo = getSystemInfo();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("system-update", systemInfo);

      // Update tray tooltip
      if (tray) {
        tray.setToolTip(`System Monitor - Memory: ${systemInfo.memoryUsage}%`);
      }
    }
  }, 1000);
}

function createTray() {
  // Create a simple icon for the tray
  const icon = nativeImage.createFromDataURL(
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAdgAAAHYBTnsmCAAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAAFPSURBVDiNpdM/S8NAGMfxz5PYpBZEcHBwEhwEwUkQnJz0DXR1dHVydnNzdBIEJ0FwcnJwEATByUkQnP0D4h+wSZM0bZLr4WLSJC0Ufpvhue/zuHs4HkII/sNqOp0epGn6AJwBx0ANHAFP4zh+XiwW79s2tQrAcrmcJ0lyDxwCB8A+sAfMAafAPXC6Xq/Pk8nkbdOmWgXgOI4jz/NOPM/bA3aBXWAH2Aa2gC1gE9gAckAGSIEEiIEICAEf8AAXMABM3zT9C9i2vWHbdt80/X8CcF13w3Xd/Qog0zTXTdNcq9Z3u912t9vdrNZ3Op1su91ered5Xr/X6w1+BXzf7/u+vw3cAjfANXAFXAIXwDlwBpwCJ8AxcAQcAgfAPrAH7AIu4AAOMB4MBod5nk+BJ+AReADugTvgFrgBroFr4Aq4BC6Ac+AMOBF/AMMX+gQVZ2N3AAAAAElFTkSuQmCC"
  );

  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Show App",
      click: () => {
        mainWindow.show();
      },
    },
    {
      label: "Quit",
      click: () => {
        app.quit();
      },
    },
  ]);

  tray.setToolTip("System Monitor");
  tray.setContextMenu(contextMenu);

  tray.on("click", () => {
    mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, "index.html"));

  mainWindow.on("closed", () => {
    if (updateInterval) {
      clearInterval(updateInterval);
    }
    mainWindow = null;
  });

  // Create tray
  createTray();

  // Start monitoring
  startMonitoring();

  // Send initial data
  setTimeout(() => {
    const systemInfo = getSystemInfo();
    mainWindow.webContents.send("system-update", systemInfo);
  }, 100);
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on("before-quit", () => {
  if (updateInterval) {
    clearInterval(updateInterval);
  }
});
