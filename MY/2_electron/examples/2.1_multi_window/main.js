const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// Track all windows
const windows = new Map();
let windowIdCounter = 1;

function createWindow(type = 'main', parentId = null) {
  const windowId = `window-${windowIdCounter++}`;

  const windowConfig = {
    width: type === 'main' ? 1000 : 600,
    height: type === 'main' ? 800 : 500,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      additionalArguments: [`--window-id=${windowId}`, `--window-type=${type}`]
    }
  };

  // If there's a parent, position relative to it
  if (parentId && windows.has(parentId)) {
    const parentWin = windows.get(parentId);
    const [x, y] = parentWin.getPosition();
    windowConfig.x = x + 30;
    windowConfig.y = y + 30;
  }

  const win = new BrowserWindow(windowConfig);

  // Load appropriate HTML file based on type
  const htmlFile = type === 'main' ? 'main.html' : 'child.html';
  win.loadFile(path.join(__dirname, htmlFile));

  // Store window reference
  windows.set(windowId, win);

  // Open DevTools for debugging
  win.webContents.openDevTools();

  // Notify all windows about the new window
  broadcastToAll('window-list-updated', getWindowList());

  // Handle window close
  win.on('closed', () => {
    windows.delete(windowId);
    // Notify remaining windows
    broadcastToAll('window-list-updated', getWindowList());
    broadcastToAll('window-closed', { windowId });
  });

  // Notify the new window of its ID after it's loaded
  win.webContents.on('did-finish-load', () => {
    win.webContents.send('window-id-assigned', { windowId, type });
  });

  return { windowId, window: win };
}

// Get list of all windows
function getWindowList() {
  return Array.from(windows.keys());
}

// Broadcast message to all windows
function broadcastToAll(channel, data) {
  windows.forEach((win, id) => {
    win.webContents.send(channel, data);
  });
}

// IPC Handlers

// Send message to specific window
ipcMain.on('send-to-window', (event, { targetWindowId, message }) => {
  console.log(`Routing message from sender to ${targetWindowId}:`, message);

  const targetWindow = windows.get(targetWindowId);

  if (targetWindow) {
    // Find sender window ID
    let senderWindowId = null;
    for (const [id, win] of windows.entries()) {
      if (win.webContents === event.sender) {
        senderWindowId = id;
        break;
      }
    }

    targetWindow.webContents.send('message-from-window', {
      senderId: senderWindowId,
      message
    });
  } else {
    console.error(`Target window ${targetWindowId} not found`);
  }
});

// Broadcast message to all windows
ipcMain.on('broadcast-message', (event, message) => {
  console.log('Broadcasting message:', message);

  // Find sender window ID
  let senderWindowId = null;
  for (const [id, win] of windows.entries()) {
    if (win.webContents === event.sender) {
      senderWindowId = id;
      break;
    }
  }

  // Send to all windows except sender
  windows.forEach((win, id) => {
    if (win.webContents !== event.sender) {
      win.webContents.send('broadcast-received', {
        senderId: senderWindowId,
        message
      });
    }
  });
});

// Create new window
ipcMain.on('create-window', (event, { type, parentId }) => {
  const { windowId } = createWindow(type, parentId);
  event.reply('window-created', { windowId });
});

// Close window
ipcMain.on('close-window', (event, { windowId }) => {
  const win = windows.get(windowId);
  if (win) {
    win.close();
  }
});

// Get window list
ipcMain.handle('get-window-list', () => {
  return getWindowList();
});

// Request window info
ipcMain.handle('get-window-info', (event, { windowId }) => {
  const win = windows.get(windowId);
  if (win) {
    const [x, y] = win.getPosition();
    const [width, height] = win.getSize();
    return {
      windowId,
      position: { x, y },
      size: { width, height },
      title: win.getTitle(),
      focused: win.isFocused()
    };
  }
  return null;
});

app.whenReady().then(() => {
  createWindow('main');

  app.on('activate', () => {
    if (windows.size === 0) {
      createWindow('main');
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
