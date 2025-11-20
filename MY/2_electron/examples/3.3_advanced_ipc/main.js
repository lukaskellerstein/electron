const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow = null;

// Simulate database or network operations with delays
const simulateDelay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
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
// Pattern 1: Request with Timeout
// ============================================================

ipcMain.handle('slow-operation', async (event, { delay, shouldFail }) => {
  await simulateDelay(delay);

  if (shouldFail) {
    throw new Error('Operation failed as requested');
  }

  return {
    success: true,
    message: `Completed after ${delay}ms`,
    timestamp: Date.now()
  };
});

// ============================================================
// Pattern 2: Retry Logic with Exponential Backoff
// ============================================================

let retryCounter = 0;

ipcMain.handle('unreliable-operation', async (event, { failureRate }) => {
  retryCounter++;
  await simulateDelay(100);

  // Simulate random failures
  const shouldFail = Math.random() < failureRate;

  if (shouldFail) {
    throw new Error(`Operation failed (attempt ${retryCounter})`);
  }

  const result = {
    success: true,
    message: `Success after ${retryCounter} attempt(s)`,
    timestamp: Date.now()
  };

  retryCounter = 0; // Reset on success
  return result;
});

// ============================================================
// Pattern 3: Streaming Data
// ============================================================

const streamingSessions = new Map();

ipcMain.on('start-stream', (event, { streamId, chunkCount, interval }) => {
  if (streamingSessions.has(streamId)) {
    return; // Stream already running
  }

  let currentChunk = 0;

  const intervalId = setInterval(() => {
    if (currentChunk >= chunkCount) {
      clearInterval(intervalId);
      streamingSessions.delete(streamId);

      mainWindow.webContents.send('stream-complete', {
        streamId,
        totalChunks: chunkCount
      });
      return;
    }

    mainWindow.webContents.send('stream-chunk', {
      streamId,
      chunkIndex: currentChunk,
      data: `Chunk ${currentChunk + 1} of ${chunkCount}`,
      progress: ((currentChunk + 1) / chunkCount) * 100
    });

    currentChunk++;
  }, interval);

  streamingSessions.set(streamId, intervalId);
});

ipcMain.on('stop-stream', (event, { streamId }) => {
  const intervalId = streamingSessions.get(streamId);

  if (intervalId) {
    clearInterval(intervalId);
    streamingSessions.delete(streamId);

    mainWindow.webContents.send('stream-cancelled', { streamId });
  }
});

// ============================================================
// Pattern 4: Cancellable Operation
// ============================================================

const cancellableOperations = new Map();

ipcMain.handle('start-cancellable-operation', async (event, { operationId, duration }) => {
  return new Promise((resolve, reject) => {
    let cancelled = false;

    // Store cancel function
    cancellableOperations.set(operationId, () => {
      cancelled = true;
      reject(new Error('Operation cancelled'));
    });

    // Simulate long operation with periodic checks
    const startTime = Date.now();
    const checkInterval = 100;
    let progress = 0;

    const interval = setInterval(() => {
      if (cancelled) {
        clearInterval(interval);
        cancellableOperations.delete(operationId);
        return;
      }

      progress = ((Date.now() - startTime) / duration) * 100;

      mainWindow.webContents.send('cancellable-progress', {
        operationId,
        progress: Math.min(progress, 100)
      });

      if (progress >= 100) {
        clearInterval(interval);
        cancellableOperations.delete(operationId);
        resolve({
          success: true,
          message: `Operation ${operationId} completed`,
          duration
        });
      }
    }, checkInterval);
  });
});

ipcMain.on('cancel-operation', (event, { operationId }) => {
  const cancelFn = cancellableOperations.get(operationId);
  if (cancelFn) {
    cancelFn();
  }
});

// ============================================================
// Pattern 5: Batch Operations
// ============================================================

ipcMain.handle('batch-operation', async (event, { operations }) => {
  const results = [];

  for (const op of operations) {
    try {
      await simulateDelay(op.delay || 100);

      if (op.shouldFail) {
        throw new Error(`Operation ${op.id} failed`);
      }

      results.push({
        id: op.id,
        success: true,
        result: `Result for ${op.id}`
      });

      // Send progress update
      mainWindow.webContents.send('batch-progress', {
        completed: results.length,
        total: operations.length,
        progress: (results.length / operations.length) * 100
      });
    } catch (error) {
      results.push({
        id: op.id,
        success: false,
        error: error.message
      });
    }
  }

  return { results };
});

// ============================================================
// Pattern 6: Rate Limiting
// ============================================================

class RateLimiter {
  constructor(maxRequests, windowMs) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.requests = [];
  }

  async acquire() {
    const now = Date.now();

    // Remove old requests outside the window
    this.requests = this.requests.filter(time => now - time < this.windowMs);

    if (this.requests.length >= this.maxRequests) {
      const oldestRequest = this.requests[0];
      const waitTime = this.windowMs - (now - oldestRequest);

      await simulateDelay(waitTime);
      return this.acquire(); // Retry
    }

    this.requests.push(now);
  }
}

const rateLimiter = new RateLimiter(5, 1000); // 5 requests per second

ipcMain.handle('rate-limited-operation', async (event, { data }) => {
  await rateLimiter.acquire();

  return {
    success: true,
    message: `Processed: ${data}`,
    timestamp: Date.now()
  };
});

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
