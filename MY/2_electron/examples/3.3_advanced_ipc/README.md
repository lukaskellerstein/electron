# Example 3.3: Advanced IPC Patterns

This example demonstrates advanced patterns for production-ready Electron applications, including timeouts, retries, streaming, cancellation, batching, and rate limiting.

## What This Example Shows

- Timeout handling for operations
- Retry logic with exponential backoff
- Data streaming with progress tracking
- Cancellable long-running operations
- Batch processing with progress
- Rate limiting requests
- Client-side request queue

## Patterns Demonstrated

### 1. Timeout Pattern

Operations that must complete within a time limit.

**Use case**: API calls, database queries, file operations

```javascript
const result = await window.electronAPI.withTimeout(
  window.electronAPI.slowOperation(2000, false),
  3000 // timeout after 3 seconds
);
```

**When to use**:
- Network requests
- External API calls
- Database operations
- Any operation that might hang

---

### 2. Retry with Exponential Backoff

Automatically retry failed operations with increasing delays.

**Use case**: Unreliable network operations, transient failures

```javascript
const result = await window.electronAPI.withRetry(
  () => window.electronAPI.unreliableOperation(0.5),
  3,    // max 3 attempts
  1000  // base delay 1s (then 2s, 4s...)
);
```

**Backoff schedule**:
- Attempt 1: Immediate
- Attempt 2: Wait 1s
- Attempt 3: Wait 2s
- Attempt 4: Wait 4s

**When to use**:
- Network requests
- Rate-limited APIs
- Database connection issues
- File system operations

---

### 3. Data Streaming

Stream large datasets in chunks with progress tracking.

**Use case**: Large file processing, real-time data, progressive loading

```javascript
// Start stream
window.electronAPI.startStream('stream-1', 20, 200);

// Listen for chunks
window.electronAPI.onStreamChunk((data) => {
  console.log(`Chunk ${data.chunkIndex}: ${data.progress}%`);
});

// Listen for completion
window.electronAPI.onStreamComplete((data) => {
  console.log('Stream complete!');
});
```

**When to use**:
- Large file processing
- Database result pagination
- Real-time data feeds
- Progressive data loading

---

### 4. Cancellable Operations

Long-running operations that can be cancelled mid-execution.

**Use case**: File uploads, data processing, downloads

```javascript
// Start operation
const operationId = 'op-123';
const promise = window.electronAPI.startCancellableOperation(operationId, 5000);

// Cancel if needed
window.electronAPI.cancelOperation(operationId);

// Listen for progress
window.electronAPI.onCancellableProgress((data) => {
  console.log(`Progress: ${data.progress}%`);
});
```

**When to use**:
- File uploads/downloads
- Video encoding
- Data export
- Long computations

---

### 5. Batch Operations

Process multiple operations sequentially with progress tracking.

**Use case**: Bulk updates, mass imports, sequential processing

```javascript
const operations = [
  { id: 'op-1', delay: 100 },
  { id: 'op-2', delay: 200 },
  { id: 'op-3', delay: 150 }
];

const result = await window.electronAPI.batchOperation(operations);

// Listen for progress
window.electronAPI.onBatchProgress((data) => {
  console.log(`${data.completed}/${data.total}`);
});
```

**When to use**:
- Bulk data imports
- Mass updates
- Sequential file processing
- Multi-step workflows

---

### 6. Rate Limiting

Limit request rate to prevent overwhelming services.

**Use case**: API rate limits, resource protection

```javascript
// Automatically rate-limited to 5 requests/second
for (let i = 0; i < 10; i++) {
  await window.electronAPI.rateLimitedOperation(`Request ${i}`);
}
```

**When to use**:
- External APIs with rate limits
- Protecting backend services
- Preventing abuse
- Resource throttling

---

### 7. Request Queue (Client-side)

Queue requests to process one at a time.

**Use case**: Serializing operations, preventing race conditions

```javascript
const queue = window.electronAPI.createRequestQueue();

// Add requests
queue.add(() => window.electronAPI.someOperation());
queue.add(() => window.electronAPI.anotherOperation());

// Check queue size
console.log(`Queue size: ${queue.size()}`);
```

**When to use**:
- Preventing concurrent writes
- Serializing database operations
- Managing resource access
- Avoiding race conditions

---

## Running

```bash
npm install
npm start
```

## Usage

### 1. Timeout
- Set operation delay and timeout limit
- Optionally simulate failure
- Click "Test Timeout"
- See if operation completes or times out

### 2. Retry
- Set failure rate (0-1)
- Set max attempts
- Click "Test Retry"
- Watch retry attempts with exponential backoff

### 3. Streaming
- Set chunk count and interval
- Click "Start Stream"
- Watch chunks arrive in real-time
- Click "Stop Stream" to cancel

### 4. Cancellable Operations
- Set duration
- Click "Start Operation"
- Watch progress
- Click "Cancel" to stop mid-execution

### 5. Batch Operations
- Set number of operations
- Click "Run Batch"
- Watch progress as each operation completes

### 6. Rate Limiting
- Click "Send 10 Requests"
- Watch requests being rate-limited to 5/second
- See timestamps showing throttling

### 7. Request Queue
- Click "Test Queue"
- Watch 10 requests being processed one at a time
- See queue size decrease as requests complete

## Code Structure

- `main.js` - Main process with all IPC handlers
- `preload.js` - Advanced pattern wrappers and utilities
- `index.html` - UI for testing all patterns
- `renderer.js` - Client-side logic for each pattern
- `styles.css` - Styling

## Implementation Details

### Timeout (Preload)

```javascript
withTimeout: async (promise, timeoutMs) => {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Timeout after ${timeoutMs}ms`)), timeoutMs)
    )
  ]);
}
```

### Retry with Backoff (Preload)

```javascript
withRetry: async (fn, maxAttempts = 3, baseDelay = 1000) => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxAttempts) throw error;

      // Exponential backoff
      const delay = baseDelay * Math.pow(2, attempt - 1);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}
```

### Streaming (Main)

```javascript
ipcMain.on('start-stream', (event, { streamId, chunkCount, interval }) => {
  let currentChunk = 0;

  const intervalId = setInterval(() => {
    if (currentChunk >= chunkCount) {
      clearInterval(intervalId);
      mainWindow.webContents.send('stream-complete', { streamId, totalChunks: chunkCount });
      return;
    }

    mainWindow.webContents.send('stream-chunk', {
      streamId,
      chunkIndex: currentChunk,
      progress: ((currentChunk + 1) / chunkCount) * 100
    });

    currentChunk++;
  }, interval);
});
```

### Cancellable Operation (Main)

```javascript
const cancellableOperations = new Map();

ipcMain.handle('start-cancellable-operation', async (event, { operationId, duration }) => {
  return new Promise((resolve, reject) => {
    let cancelled = false;

    cancellableOperations.set(operationId, () => {
      cancelled = true;
      reject(new Error('Operation cancelled'));
    });

    // Periodic progress checks
    const interval = setInterval(() => {
      if (cancelled) {
        clearInterval(interval);
        return;
      }

      // ... update progress ...

      if (complete) {
        clearInterval(interval);
        resolve({ success: true });
      }
    }, 100);
  });
});

ipcMain.on('cancel-operation', (event, { operationId }) => {
  const cancelFn = cancellableOperations.get(operationId);
  if (cancelFn) cancelFn();
});
```

## Production Tips

### 1. Timeout
- Set reasonable timeouts based on operation type
- Network: 10-30s
- Database: 5-10s
- File I/O: 5-15s
- Always provide user feedback for timeouts

### 2. Retry
- Don't retry on user errors (400-level HTTP codes)
- Do retry on server errors (500-level) or network issues
- Limit max attempts (3-5 is typical)
- Use exponential backoff to avoid overwhelming services
- Log all retry attempts

### 3. Streaming
- Use for datasets > 1000 items
- Chunk size depends on item complexity
- Provide cancel option for long streams
- Update UI periodically, not for every chunk

### 4. Cancellable
- Always provide cancel button for operations > 5 seconds
- Clean up resources when cancelled
- Show cancellation confirmation
- Prevent new operations until cancellation completes

### 5. Batch
- Batch size depends on operation cost
- 10-100 operations typical
- Show progress for batches > 10 items
- Allow cancellation of batch
- Report partial success (X of Y succeeded)

### 6. Rate Limiting
- Match limits to API or resource constraints
- Use server-side rate limiting when possible
- Provide user feedback when throttled
- Consider user-based limits vs global limits

### 7. Queue
- Use for operations that must not overlap
- Monitor queue size
- Set maximum queue size
- Provide queue drain option

## Error Handling

All patterns include proper error handling:

```javascript
try {
  const result = await window.electronAPI.withTimeout(
    window.electronAPI.slowOperation(2000),
    3000
  );
  // Handle success
} catch (error) {
  if (error.message.includes('timeout')) {
    // Handle timeout
  } else {
    // Handle other errors
  }
}
```

## Testing Strategies

1. **Timeout**: Test with delays longer and shorter than timeout
2. **Retry**: Test with different failure rates (0%, 50%, 100%)
3. **Streaming**: Test with small and large chunk counts
4. **Cancellable**: Cancel at different progress points
5. **Batch**: Test with successful and failing operations
6. **Rate Limit**: Send bursts of requests
7. **Queue**: Add requests rapidly, monitor processing

## Next Steps

- See Example 3.1 for basic IPC patterns
- See Example 2.2 for high-performance MessagePort
- Read CLAUDE.md for comprehensive IPC theory
