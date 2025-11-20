// State
let currentFilePath = null;
let eventLog = [];
let stats = {
  filesRead: 0,
  filesWritten: 0,
  ipcCalls: 0,
  eventsReceived: 0
};

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await loadAppInfo();
  setupEventListeners();
  logEvent('App initialized', 'File Manager ready');
});

// Load app information
async function loadAppInfo() {
  try {
    const [name, version, userDataPath] = await Promise.all([
      window.electronAPI.getAppName(),
      window.electronAPI.getAppVersion(),
      window.electronAPI.getAppPath('userData')
    ]);

    document.getElementById('appInfo').textContent = `${name} v${version}`;
    logEvent('App Info Loaded', { name, version, userDataPath });
    stats.ipcCalls += 3;
    updateStats();
  } catch (error) {
    logEvent('Error', error.message, 'error');
  }
}

// Setup Main → Renderer event listeners
function setupEventListeners() {
  // Progress updates
  window.electronAPI.onProgress((data) => {
    updateProgress(data.progress, data.message);
    stats.eventsReceived++;
    updateStats();
  });

  // Operation complete
  window.electronAPI.onOperationComplete((data) => {
    logEvent('Operation Complete', data.message, 'success');
    resetOperationUI();
    stats.eventsReceived++;
    updateStats();
  });

  // Operation cancelled
  window.electronAPI.onOperationCancelled((data) => {
    logEvent('Operation Cancelled', data.message, 'warning');
    resetOperationUI();
    stats.eventsReceived++;
    updateStats();
  });

  // Status updates
  window.electronAPI.onStatusUpdate((data) => {
    displayStatusUpdate(data);
    stats.eventsReceived++;
    updateStats();
  });
}

// Select file using dialog
async function selectFile() {
  try {
    const filePath = await window.electronAPI.openFileDialog();
    stats.ipcCalls++;
    updateStats();

    if (filePath) {
      currentFilePath = filePath;
      document.getElementById('filePath').value = filePath;
      logEvent('File Selected', filePath);
    }
  } catch (error) {
    logEvent('Error', error.message, 'error');
  }
}

// Read file
async function readFile() {
  if (!currentFilePath) {
    alert('Please select a file first');
    return;
  }

  try {
    const result = await window.electronAPI.readFile(currentFilePath);
    stats.ipcCalls++;

    if (result.success) {
      document.getElementById('fileContent').value = result.content;
      displayFileInfo(result);
      logEvent('File Read', currentFilePath);
      stats.filesRead++;
    } else {
      logEvent('Error Reading File', result.error, 'error');
    }

    updateStats();
  } catch (error) {
    logEvent('Error', error.message, 'error');
  }
}

// Save file
async function saveFile() {
  if (!currentFilePath) {
    alert('No file loaded. Use "Save As..." to create a new file.');
    return;
  }

  const content = document.getElementById('fileContent').value;

  try {
    const result = await window.electronAPI.writeFile(currentFilePath, content);
    stats.ipcCalls++;

    if (result.success) {
      logEvent('File Saved', currentFilePath, 'success');
      stats.filesWritten++;
    } else {
      logEvent('Error Saving File', result.error, 'error');
    }

    updateStats();
  } catch (error) {
    logEvent('Error', error.message, 'error');
  }
}

// Save file as
async function saveFileAs() {
  const content = document.getElementById('fileContent').value;

  if (!content.trim()) {
    alert('Content is empty. Write something first.');
    return;
  }

  try {
    const filePath = await window.electronAPI.saveFileDialog();
    stats.ipcCalls++;

    if (filePath) {
      const result = await window.electronAPI.writeFile(filePath, content);
      stats.ipcCalls++;

      if (result.success) {
        currentFilePath = filePath;
        document.getElementById('filePath').value = filePath;
        logEvent('File Saved As', filePath, 'success');
        stats.filesWritten++;
      } else {
        logEvent('Error Saving File', result.error, 'error');
      }
    }

    updateStats();
  } catch (error) {
    logEvent('Error', error.message, 'error');
  }
}

// Get file info
async function getFileInfo() {
  if (!currentFilePath) {
    alert('Please select a file first');
    return;
  }

  try {
    const result = await window.electronAPI.getFileInfo(currentFilePath);
    stats.ipcCalls++;
    updateStats();

    if (result.success) {
      displayFileInfo(result);
      logEvent('File Info Retrieved', currentFilePath);
    } else {
      logEvent('Error Getting File Info', result.error, 'error');
    }
  } catch (error) {
    logEvent('Error', error.message, 'error');
  }
}

// Display file info
function displayFileInfo(info) {
  const fileInfoDiv = document.getElementById('fileInfo');
  fileInfoDiv.style.display = 'block';
  const created = info.created ? new Date(info.created).toLocaleString() : '';
  const modified = new Date(info.modified).toLocaleString();

  fileInfoDiv.innerHTML = '<h3>File Information</h3>' +
    '<p><strong>Size:</strong> ' + info.size + ' bytes</p>' +
    '<p><strong>Modified:</strong> ' + modified + '</p>' +
    (created ? '<p><strong>Created:</strong> ' + created + '</p>' : '');
}

// Clear content
function clearContent() {
  document.getElementById('fileContent').value = '';
  document.getElementById('filePath').value = '';
  currentFilePath = null;
  document.getElementById('fileInfo').style.display = 'none';
  logEvent('Content Cleared', 'Editor cleared');
}

// Log event (fire-and-forget)
function logEvent(title, data, type = 'info') {
  const entry = {
    title,
    data,
    type,
    timestamp: new Date().toLocaleTimeString()
  };

  eventLog.unshift(entry);
  if (eventLog.length > 100) eventLog = eventLog.slice(0, 100);

  renderEventLog();

  // Send to main process (fire-and-forget)
  window.electronAPI.logEvent({ title, data, type });
}

// Show notification
function showNotification() {
  window.electronAPI.showNotification('File Manager', 'This is a test notification!');
  logEvent('Notification Sent', 'Test notification');
  stats.ipcCalls++;
  updateStats();
}

// Start long operation
function startLongOperation() {
  window.electronAPI.startLongOperation();
  document.getElementById('startBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = false;
  logEvent('Long Operation Started', 'Simulated long operation');
  stats.ipcCalls++;
  updateStats();
}

// Cancel operation
function cancelOperation() {
  window.electronAPI.cancelOperation();
  stats.ipcCalls++;
  updateStats();
}

// Update progress
function updateProgress(progress, message) {
  document.getElementById('progressFill').style.width = progress + '%';
  document.getElementById('progressText').textContent = progress + '% - ' + message;
}

// Reset operation UI
function resetOperationUI() {
  document.getElementById('startBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = true;
  updateProgress(0, '0%');
}

// Display status update
function displayStatusUpdate(data) {
  const statusDiv = document.getElementById('statusUpdates');
  const time = new Date(data.timestamp).toLocaleTimeString();

  const html = '<div class="status-update">' +
    '<p><strong>' + time + ':</strong> ' + data.status + '</p>' +
    '<p>Memory: ' + data.metrics.memory + '% | CPU: ' + data.metrics.cpu + '%</p>' +
    '</div>';

  const existing = statusDiv.innerHTML;
  const updates = existing.split('</div>').slice(0, 5);
  statusDiv.innerHTML = html + updates.join('</div>') + (updates.length > 0 ? '</div>' : '');
}

// Render event log
function renderEventLog() {
  const logDiv = document.getElementById('eventLog');

  if (eventLog.length === 0) {
    logDiv.innerHTML = '<div class="empty-state">No events logged yet</div>';
    return;
  }

  logDiv.innerHTML = eventLog.map(entry =>
    '<div class="log-entry">' +
    '<strong>[' + entry.timestamp + '] ' + entry.title + ':</strong> ' +
    JSON.stringify(entry.data) +
    '</div>'
  ).join('');

  document.getElementById('eventCount').textContent = eventLog.length;
}

// Clear event log
function clearEventLog() {
  eventLog = [];
  renderEventLog();
}

// Update statistics
function updateStats() {
  document.getElementById('filesRead').textContent = stats.filesRead;
  document.getElementById('filesWritten').textContent = stats.filesWritten;
  document.getElementById('ipcCalls').textContent = stats.ipcCalls;
  document.getElementById('eventsReceived').textContent = stats.eventsReceived;
}
