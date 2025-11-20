const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  mainWindow.webContents.openDevTools();
}

// ============================================================
// Pattern 1: invoke/handle (Request-Response)
// ============================================================

// Get app version
ipcMain.handle('app:get-version', () => {
  return app.getVersion();
});

// Get app name
ipcMain.handle('app:get-name', () => {
  return app.getName();
});

// Get app path
ipcMain.handle('app:get-path', (event, name) => {
  return app.getPath(name);
});

// Open file dialog
ipcMain.handle('dialog:open-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Text Files', extensions: ['txt', 'md', 'json'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (result.canceled) {
    return null;
  }

  return result.filePaths[0];
});

// Save file dialog
ipcMain.handle('dialog:save-file', async () => {
  const result = await dialog.showSaveDialog(mainWindow, {
    filters: [
      { name: 'Text Files', extensions: ['txt'] },
      { name: 'Markdown Files', extensions: ['md'] },
      { name: 'JSON Files', extensions: ['json'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (result.canceled) {
    return null;
  }

  return result.filePath;
});

// Read file
ipcMain.handle('file:read', async (event, filePath) => {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const stats = await fs.stat(filePath);

    return {
      success: true,
      content,
      size: stats.size,
      modified: stats.mtime
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
});

// Write file
ipcMain.handle('file:write', async (event, filePath, content) => {
  try {
    await fs.writeFile(filePath, content, 'utf-8');
    const stats = await fs.stat(filePath);

    return {
      success: true,
      size: stats.size,
      modified: stats.mtime
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
});

// Get file info
ipcMain.handle('file:get-info', async (event, filePath) => {
  try {
    const stats = await fs.stat(filePath);

    return {
      success: true,
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
      isFile: stats.isFile(),
      isDirectory: stats.isDirectory()
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
});

// Delete file
ipcMain.handle('file:delete', async (event, filePath) => {
  try {
    await fs.unlink(filePath);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
});

// ============================================================
// Pattern 2: send/on (Fire-and-Forget)
// ============================================================

// Log event (fire-and-forget)
ipcMain.on('log:event', (event, data) => {
  console.log('[Renderer Event]', data);
});

// Show notification
ipcMain.on('notification:show', (event, { title, body }) => {
  console.log(`[Notification] ${title}: ${body}`);
  // Could use Electron's Notification API here
});

// ============================================================
// Main → Renderer Communication
// ============================================================

// Simulate sending progress updates for long operations
let progressInterval = null;

ipcMain.on('operation:start-long', (event) => {
  let progress = 0;
  progressInterval = setInterval(() => {
    progress += 10;

    mainWindow.webContents.send('operation:progress', {
      progress,
      message: `Processing... ${progress}%`
    });

    if (progress >= 100) {
      clearInterval(progressInterval);
      mainWindow.webContents.send('operation:complete', {
        message: 'Operation completed successfully!'
      });
    }
  }, 500);
});

ipcMain.on('operation:cancel', () => {
  if (progressInterval) {
    clearInterval(progressInterval);
    progressInterval = null;
    mainWindow.webContents.send('operation:cancelled', {
      message: 'Operation cancelled by user'
    });
  }
});

// Send random status updates (simulated)
setInterval(() => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('status:update', {
      timestamp: Date.now(),
      status: 'System is running smoothly',
      metrics: {
        memory: Math.floor(Math.random() * 100),
        cpu: Math.floor(Math.random() * 50)
      }
    });
  }
}, 5000);

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
