const { app, BrowserWindow, ipcMain, MessageChannelMain } = require('electron');
const path = require('path');

const windows = new Map();
let windowIdCounter = 1;

function createWindow(type = 'main') {
  const windowId = `window-${windowIdCounter++}`;

  const win = new BrowserWindow({
    width: type === 'main' ? 1000 : 700,
    height: type === 'main' ? 800 : 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      additionalArguments: [`--window-id=${windowId}`, `--window-type=${type}`]
    }
  });

  const htmlFile = type === 'main' ? 'main.html' : 'child.html';
  win.loadFile(path.join(__dirname, htmlFile));
  win.webContents.openDevTools();

  windows.set(windowId, win);

  win.on('closed', () => {
    windows.delete(windowId);
    broadcastWindowList();
  });

  win.webContents.on('did-finish-load', () => {
    win.webContents.send('window-id-assigned', { windowId, type });
  });

  broadcastWindowList();
  return { windowId, window: win };
}

function broadcastWindowList() {
  const windowList = Array.from(windows.keys());
  windows.forEach((win) => {
    win.webContents.send('window-list-updated', windowList);
  });
}

// Create new window
ipcMain.on('create-window', (event, { type }) => {
  const { windowId } = createWindow(type);
  event.reply('window-created', { windowId });
});

// Get window list
ipcMain.handle('get-window-list', () => {
  return Array.from(windows.keys());
});

// Establish MessagePort connection between two renderers
ipcMain.on('request-direct-channel', (event, { targetWindowId }) => {
  const targetWindow = windows.get(targetWindowId);

  if (!targetWindow) {
    console.error(`Target window ${targetWindowId} not found`);
    return;
  }

  // Find sender window ID
  let senderWindowId = null;
  for (const [id, win] of windows.entries()) {
    if (win.webContents === event.sender) {
      senderWindowId = id;
      break;
    }
  }

  if (!senderWindowId) {
    console.error('Sender window not found');
    return;
  }

  console.log(`Establishing MessagePort between ${senderWindowId} and ${targetWindowId}`);

  // Create MessageChannel
  const { port1, port2 } = new MessageChannelMain();

  // Send port1 to requesting window (sender)
  event.sender.postMessage('direct-channel-ready', {
    peerId: targetWindowId
  }, [port1]);

  // Send port2 to target window
  targetWindow.webContents.postMessage('direct-channel-ready', {
    peerId: senderWindowId
  }, [port2]);

  console.log(`MessagePort established between ${senderWindowId} ↔ ${targetWindowId}`);
});

// Traditional relay for comparison
ipcMain.on('send-via-relay', (event, { targetWindowId, message }) => {
  const targetWindow = windows.get(targetWindowId);

  if (targetWindow) {
    let senderWindowId = null;
    for (const [id, win] of windows.entries()) {
      if (win.webContents === event.sender) {
        senderWindowId = id;
        break;
      }
    }

    targetWindow.webContents.send('message-via-relay', {
      senderId: senderWindowId,
      message
    });
  }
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
