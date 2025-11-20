const { app, BrowserWindow } = require('electron');
const path = require('path');

// Check if headless mode is requested via command line argument
const isHeadless = process.argv.includes('--headless');

let mainWindow;

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: !isHeadless, // Don't show window if in headless mode
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    }
  });

  // In development, load from Vite dev server
  // In production, load from built files
  const isDev = process.env.NODE_ENV === 'development' || process.argv.includes('dev');

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    if (!isHeadless) {
      mainWindow.webContents.openDevTools();
    }
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  }

  // Log when window is ready
  mainWindow.webContents.on('did-finish-load', () => {
    console.log(`Electron window loaded in ${isHeadless ? 'HEADLESS' : 'NORMAL'} mode`);

    // In headless mode, you might want to do something and then quit
    if (isHeadless) {
      console.log('Running in headless mode...');

      // Example: Take a screenshot or perform automated tasks
      mainWindow.webContents.executeJavaScript('document.title').then(title => {
        console.log('Page title:', title);
      });

      // Example: Quit after 5 seconds in headless mode
      setTimeout(() => {
        console.log('Headless execution complete, quitting...');
        app.quit();
      }, 5000);
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// This method will be called when Electron has finished initialization
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Log app events
app.on('ready', () => {
  console.log('Electron app is ready');
});

app.on('will-quit', () => {
  console.log('Electron app is quitting');
});
