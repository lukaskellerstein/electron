const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { fork } = require('child_process');
const AIServer = require('./ai-server');

let mainWindow;
let aiServer;
let serverProcess;

async function createWindow() {
  // Start AI server in same process (alternative: use fork for separate process)
  aiServer = new AIServer(3001);
  await aiServer.start();

  // Alternative: Start AI server in separate process
  // serverProcess = fork(path.join(__dirname, 'ai-server.js'));

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// IPC handlers for AI service
ipcMain.handle('ai-service-health', async () => {
  try {
    const response = await fetch('http://localhost:3001/health');
    return await response.json();
  } catch (error) {
    return { status: 'error', error: error.message };
  }
});

ipcMain.handle('ai-service-initialize', async (event, apiKey) => {
  try {
    const response = await fetch('http://localhost:3001/api/initialize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey }),
    });
    return await response.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
});

app.whenReady().then(createWindow);

app.on('window-all-closed', async () => {
  if (aiServer) {
    await aiServer.stop();
  }
  if (serverProcess) {
    serverProcess.kill();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
