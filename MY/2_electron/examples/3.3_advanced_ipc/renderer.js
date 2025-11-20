// State
let currentStreamId = null;
let currentOperationId = null;
let requestQueue = null;
let queueStats = { processed: 0 };

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  requestQueue = window.electronAPI.createRequestQueue();
});

// Setup event listeners
function setupEventListeners() {
  // Stream events
  window.electronAPI.onStreamChunk((data) => {
    if (data.streamId === currentStreamId) {
      updateStreamProgress(data.progress);
      logStream(`Received chunk ${data.chunkIndex + 1}: ${data.data}`);
    }
  });

  window.electronAPI.onStreamComplete((data) => {
    if (data.streamId === currentStreamId) {
      updateStreamProgress(100);
      logStream(`✅ Stream complete! Total chunks: ${data.totalChunks}`, 'success');
      resetStreamUI();
    }
  });

  window.electronAPI.onStreamCancelled((data) => {
    if (data.streamId === currentStreamId) {
      logStream('❌ Stream cancelled', 'error');
      resetStreamUI();
    }
  });

  // Cancellable operation events
  window.electronAPI.onCancellableProgress((data) => {
    if (data.operationId === currentOperationId) {
      updateCancellableProgress(data.progress);
    }
  });

  // Batch progress
  window.electronAPI.onBatchProgress((data) => {
    updateBatchProgress(data.progress);
    document.getElementById('batchProgressText').textContent =
      `${data.completed}/${data.total} (${data.progress.toFixed(0)}%)`;
  });
}

// ============================================================
// Pattern 1: Timeout
// ============================================================

async function testTimeout() {
  const delay = parseInt(document.getElementById('timeoutDelay').value);
  const timeout = parseInt(document.getElementById('timeoutLimit').value);
  const shouldFail = document.getElementById('timeoutShouldFail').checked;
  const resultDiv = document.getElementById('timeoutResult');

  resultDiv.style.display = 'block';
  resultDiv.innerHTML = '<p>⏳ Running operation...</p>';
  resultDiv.className = 'info-box';

  try {
    const result = await window.electronAPI.withTimeout(
      window.electronAPI.slowOperation(delay, shouldFail),
      timeout
    );

    resultDiv.innerHTML = `<p>✅ <strong>Success!</strong></p><p>${result.message}</p>`;
    resultDiv.className = 'info-box';
    resultDiv.style.background = '#d4edda';
  } catch (error) {
    resultDiv.innerHTML = `<p>❌ <strong>Error:</strong></p><p>${error.message}</p>`;
    resultDiv.className = 'info-box';
    resultDiv.style.background = '#f8d7da';
  }
}

// ============================================================
// Pattern 2: Retry with Exponential Backoff
// ============================================================

async function testRetry() {
  const failureRate = parseFloat(document.getElementById('failureRate').value);
  const maxAttempts = parseInt(document.getElementById('maxAttempts').value);
  const resultDiv = document.getElementById('retryResult');
  const logDiv = document.getElementById('retryLog');

  resultDiv.style.display = 'block';
  resultDiv.innerHTML = '<p>⏳ Attempting operation with retry logic...</p>';
  logDiv.innerHTML = '';

  const logRetry = (msg) => {
    logDiv.innerHTML += `<div class="log-entry">${msg}</div>`;
  };

  try {
    const result = await window.electronAPI.withRetry(
      () => window.electronAPI.unreliableOperation(failureRate),
      maxAttempts,
      500
    );

    resultDiv.innerHTML = `<p>✅ <strong>Success!</strong></p><p>${result.message}</p>`;
    resultDiv.style.background = '#d4edda';
    logRetry('✅ Operation succeeded');
  } catch (error) {
    resultDiv.innerHTML = `<p>❌ <strong>Failed:</strong></p><p>${error.message}</p>`;
    resultDiv.style.background = '#f8d7da';
    logRetry(`❌ ${error.message}`);
  }
}

// ============================================================
// Pattern 3: Streaming
// ============================================================

function startStream() {
  const chunkCount = parseInt(document.getElementById('chunkCount').value);
  const interval = parseInt(document.getElementById('chunkInterval').value);

  currentStreamId = `stream-${Date.now()}`;

  window.electronAPI.startStream(currentStreamId, chunkCount, interval);

  document.getElementById('startStreamBtn').disabled = true;
  document.getElementById('stopStreamBtn').disabled = false;
  document.getElementById('streamLog').innerHTML = '';

  logStream(`🚀 Starting stream: ${chunkCount} chunks at ${interval}ms intervals`);
}

function stopStream() {
  if (currentStreamId) {
    window.electronAPI.stopStream(currentStreamId);
    logStream('⏸️ Stopping stream...');
  }
}

function resetStreamUI() {
  document.getElementById('startStreamBtn').disabled = false;
  document.getElementById('stopStreamBtn').disabled = true;
  updateStreamProgress(0);
  currentStreamId = null;
}

function updateStreamProgress(progress) {
  document.getElementById('streamProgress').style.width = `${progress}%`;
  document.getElementById('streamProgressText').textContent = `${progress.toFixed(0)}%`;
}

function logStream(message, type = 'info') {
  const logDiv = document.getElementById('streamLog');
  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
  logDiv.insertBefore(entry, logDiv.firstChild);
}

// ============================================================
// Pattern 4: Cancellable Operations
// ============================================================

async function startCancellable() {
  const duration = parseInt(document.getElementById('cancellableDuration').value);

  currentOperationId = `op-${Date.now()}`;

  document.getElementById('startCancellableBtn').disabled = true;
  document.getElementById('cancelCancellableBtn').disabled = false;
  document.getElementById('cancellableResult').style.display = 'none';
  updateCancellableProgress(0);

  try {
    const result = await window.electronAPI.startCancellableOperation(currentOperationId, duration);

    const resultDiv = document.getElementById('cancellableResult');
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `<p>✅ <strong>Completed!</strong></p><p>${result.message}</p>`;
    resultDiv.style.background = '#d4edda';

    resetCancellableUI();
  } catch (error) {
    const resultDiv = document.getElementById('cancellableResult');
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `<p>❌ <strong>Cancelled:</strong></p><p>${error.message}</p>`;
    resultDiv.style.background = '#f8d7da';

    resetCancellableUI();
  }
}

function cancelCancellable() {
  if (currentOperationId) {
    window.electronAPI.cancelOperation(currentOperationId);
  }
}

function resetCancellableUI() {
  document.getElementById('startCancellableBtn').disabled = false;
  document.getElementById('cancelCancellableBtn').disabled = true;
  currentOperationId = null;
}

function updateCancellableProgress(progress) {
  document.getElementById('cancellableProgress').style.width = `${progress}%`;
  document.getElementById('cancellableProgressText').textContent = `${progress.toFixed(0)}%`;
}

// ============================================================
// Pattern 5: Batch Operations
// ============================================================

async function testBatch() {
  const count = parseInt(document.getElementById('batchCount').value);

  const operations = Array.from({ length: count }, (_, i) => ({
    id: `op-${i + 1}`,
    delay: Math.random() * 200 + 50,
    shouldFail: Math.random() < 0.1 // 10% failure rate
  }));

  updateBatchProgress(0);

  const resultDiv = document.getElementById('batchResult');
  resultDiv.style.display = 'block';
  resultDiv.innerHTML = '<p>⏳ Processing batch...</p>';

  try {
    const response = await window.electronAPI.batchOperation(operations);

    const successful = response.results.filter(r => r.success).length;
    const failed = response.results.filter(r => !r.success).length;

    resultDiv.innerHTML = `
      <p>✅ <strong>Batch Complete!</strong></p>
      <p>Successful: ${successful}</p>
      <p>Failed: ${failed}</p>
    `;
    resultDiv.style.background = '#d4edda';
  } catch (error) {
    resultDiv.innerHTML = `<p>❌ <strong>Error:</strong> ${error.message}</p>`;
    resultDiv.style.background = '#f8d7da';
  }
}

function updateBatchProgress(progress) {
  document.getElementById('batchProgress').style.width = `${progress}%`;
}

// ============================================================
// Pattern 6: Rate Limiting
// ============================================================

async function testRateLimit() {
  const resultDiv = document.getElementById('rateLimitResult');
  const logDiv = document.getElementById('rateLimitLog');

  resultDiv.style.display = 'block';
  resultDiv.innerHTML = '<p>⏳ Sending 10 requests (rate limited to 5/second)...</p>';
  logDiv.innerHTML = '';

  const startTime = Date.now();

  for (let i = 1; i <= 10; i++) {
    const timestamp = Date.now() - startTime;
    logDiv.innerHTML += `<div class="log-entry">[${timestamp}ms] Sending request ${i}...</div>`;

    await window.electronAPI.rateLimitedOperation(`Request ${i}`);

    const completedTime = Date.now() - startTime;
    logDiv.innerHTML += `<div class="log-entry">[${completedTime}ms] ✅ Request ${i} completed</div>`;
  }

  const totalTime = Date.now() - startTime;
  resultDiv.innerHTML = `<p>✅ <strong>All requests completed!</strong></p><p>Total time: ${totalTime}ms</p>`;
  resultDiv.style.background = '#d4edda';
}

// ============================================================
// Pattern 7: Request Queue
// ============================================================

async function testQueue() {
  const logDiv = document.getElementById('queueLog');
  logDiv.innerHTML = '';
  queueStats.processed = 0;

  const requests = Array.from({ length: 10 }, (_, i) => async () => {
    logDiv.innerHTML += `<div class="log-entry">Processing request ${i + 1}...</div>`;
    await new Promise(resolve => setTimeout(resolve, Math.random() * 500 + 200));
    queueStats.processed++;
    updateQueueStats();
    return `Result ${i + 1}`;
  });

  for (const req of requests) {
    requestQueue.add(req).then(result => {
      logDiv.innerHTML += `<div class="log-entry">✅ ${result}</div>`;
    });
    updateQueueStats();
    await new Promise(resolve => setTimeout(resolve, 50)); // Small delay between adds
  }
}

function updateQueueStats() {
  document.getElementById('queueSize').textContent = requestQueue.size();
  document.getElementById('queueProcessed').textContent = queueStats.processed;
}
