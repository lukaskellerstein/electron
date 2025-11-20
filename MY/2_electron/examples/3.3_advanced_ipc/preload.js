const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // ============================================================
  // Pattern 1: Timeout Wrapper
  // ============================================================

  slowOperation: (delay, shouldFail) =>
    ipcRenderer.invoke('slow-operation', { delay, shouldFail }),

  withTimeout: async (promise, timeoutMs) => {
    return Promise.race([
      promise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs)
      )
    ]);
  },

  // ============================================================
  // Pattern 2: Retry with Exponential Backoff
  // ============================================================

  unreliableOperation: (failureRate) =>
    ipcRenderer.invoke('unreliable-operation', { failureRate }),

  withRetry: async (fn, maxAttempts = 3, baseDelay = 1000) => {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        if (attempt === maxAttempts) {
          throw new Error(`Failed after ${maxAttempts} attempts: ${error.message}`);
        }

        // Exponential backoff: 1s, 2s, 4s...
        const delay = baseDelay * Math.pow(2, attempt - 1);
        console.log(`Attempt ${attempt} failed, retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  },

  // ============================================================
  // Pattern 3: Streaming
  // ============================================================

  startStream: (streamId, chunkCount, interval) =>
    ipcRenderer.send('start-stream', { streamId, chunkCount, interval }),

  stopStream: (streamId) =>
    ipcRenderer.send('stop-stream', { streamId }),

  onStreamChunk: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('stream-chunk', listener);
    return () => ipcRenderer.off('stream-chunk', listener);
  },

  onStreamComplete: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('stream-complete', listener);
    return () => ipcRenderer.off('stream-complete', listener);
  },

  onStreamCancelled: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('stream-cancelled', listener);
    return () => ipcRenderer.off('stream-cancelled', listener);
  },

  // ============================================================
  // Pattern 4: Cancellable Operations
  // ============================================================

  startCancellableOperation: (operationId, duration) =>
    ipcRenderer.invoke('start-cancellable-operation', { operationId, duration }),

  cancelOperation: (operationId) =>
    ipcRenderer.send('cancel-operation', { operationId }),

  onCancellableProgress: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('cancellable-progress', listener);
    return () => ipcRenderer.off('cancellable-progress', listener);
  },

  // ============================================================
  // Pattern 5: Batch Operations
  // ============================================================

  batchOperation: (operations) =>
    ipcRenderer.invoke('batch-operation', { operations }),

  onBatchProgress: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('batch-progress', listener);
    return () => ipcRenderer.off('batch-progress', listener);
  },

  // ============================================================
  // Pattern 6: Rate Limiting
  // ============================================================

  rateLimitedOperation: (data) =>
    ipcRenderer.invoke('rate-limited-operation', { data }),

  // ============================================================
  // Pattern 7: Request Queue (Client-side)
  // ============================================================

  createRequestQueue: () => {
    const queue = [];
    let processing = false;

    const process = async () => {
      if (processing || queue.length === 0) return;

      processing = true;
      const { fn, resolve, reject } = queue.shift();

      try {
        const result = await fn();
        resolve(result);
      } catch (error) {
        reject(error);
      } finally {
        processing = false;
        process(); // Process next
      }
    };

    return {
      add: (fn) => {
        return new Promise((resolve, reject) => {
          queue.push({ fn, resolve, reject });
          process();
        });
      },
      size: () => queue.length,
      clear: () => { queue.length = 0; }
    };
  }
});

console.log('Preload: Advanced IPC patterns exposed');
