// State
let myWindowId = null;
let windowList = [];
let messageLog = [];
let stats = {
  sent: 0,
  received: 0,
  broadcast: 0
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  myWindowId = window.electronAPI.getWindowId();
  document.getElementById('windowId').textContent = `Window ID: ${myWindowId}`;

  setupEventListeners();
  refreshWindowList();
});

// Setup event listeners
function setupEventListeners() {
  // Listen for window ID assignment
  window.electronAPI.onWindowIdAssigned(({ windowId, type }) => {
    myWindowId = windowId;
    document.getElementById('windowId').textContent = `Window ID: ${windowId}`;
    logSystemMessage(`Window initialized as ${type}`);
  });

  // Listen for messages from other windows
  window.electronAPI.onMessageFromWindow(({ senderId, message }) => {
    stats.received++;
    updateStats();
    logMessage('received', senderId, message);
    showNotification(`Message from ${senderId}`);
  });

  // Listen for broadcast messages
  window.electronAPI.onBroadcastReceived(({ senderId, message }) => {
    stats.received++;
    updateStats();
    logMessage('broadcast', senderId, message);
    showNotification(`Broadcast from ${senderId}`);
  });

  // Listen for window list updates
  window.electronAPI.onWindowListUpdated((windows) => {
    windowList = windows.filter(id => id !== myWindowId);
    updateWindowList();
    updateWindowCount();
  });

  // Listen for window closed events
  window.electronAPI.onWindowClosed(({ windowId }) => {
    logSystemMessage(`Window ${windowId} closed`);
  });
}

// Create new child window
async function createChildWindow() {
  window.electronAPI.createWindow('child', myWindowId);
  logSystemMessage('Creating new child window...');
}

// Refresh window list
async function refreshWindowList() {
  const windows = await window.electronAPI.getWindowList();
  windowList = windows.filter(id => id !== myWindowId);
  updateWindowList();
  updateWindowCount();
}

// Update window list UI
function updateWindowList() {
  const container = document.getElementById('windowList');
  const select = document.getElementById('messageTarget');

  if (windowList.length === 0) {
    container.innerHTML = '<div class="empty-state">No other windows yet</div>';
    select.innerHTML = '<option value="">-- No windows available --</option>';
    return;
  }

  // Update list display
  container.innerHTML = windowList.map(windowId => `
    <div class="window-item">
      <div class="window-item-info">
        <div class="window-item-id">${windowId}</div>
      </div>
      <div class="window-item-actions">
        <button class="btn-primary" onclick="sendQuickMessage('${windowId}')">Send Message</button>
        <button class="btn-danger" onclick="closeWindow('${windowId}')">Close</button>
      </div>
    </div>
  `).join('');

  // Update select dropdown
  select.innerHTML = '<option value="">-- Select Target Window --</option>' +
    windowList.map(windowId => `<option value="${windowId}">${windowId}</option>`).join('');
}

// Send message to specific window
function sendMessage() {
  const targetId = document.getElementById('messageTarget').value;
  const content = document.getElementById('messageContent').value;
  const type = document.getElementById('messageType').value;

  if (!targetId) {
    alert('Please select a target window');
    return;
  }

  if (!content.trim()) {
    alert('Please enter message content');
    return;
  }

  const message = {
    type,
    content,
    timestamp: Date.now()
  };

  window.electronAPI.sendToWindow(targetId, message);

  stats.sent++;
  updateStats();
  logMessage('sent', targetId, message);

  // Clear input
  document.getElementById('messageContent').value = '';
}

// Send quick message
function sendQuickMessage(targetId) {
  const message = {
    type: 'quick',
    content: `Quick message from ${myWindowId}`,
    timestamp: Date.now()
  };

  window.electronAPI.sendToWindow(targetId, message);

  stats.sent++;
  updateStats();
  logMessage('sent', targetId, message);
}

// Broadcast message to all windows
function broadcastMessage() {
  const content = document.getElementById('messageContent').value;

  if (!content.trim()) {
    alert('Please enter message content');
    return;
  }

  const message = {
    type: 'broadcast',
    content,
    timestamp: Date.now()
  };

  window.electronAPI.broadcastMessage(message);

  stats.broadcast++;
  updateStats();
  logMessage('broadcast', 'ALL WINDOWS', message);

  // Clear input
  document.getElementById('messageContent').value = '';
}

// Close a window
function closeWindow(windowId) {
  if (confirm(`Close window ${windowId}?`)) {
    window.electronAPI.closeWindow(windowId);
  }
}

// Log message
function logMessage(direction, target, message) {
  const entry = {
    direction,
    target,
    message,
    timestamp: new Date().toLocaleTimeString()
  };

  messageLog.unshift(entry);

  // Keep last 50 messages
  if (messageLog.length > 50) {
    messageLog = messageLog.slice(0, 50);
  }

  renderLog();
}

// Log system message
function logSystemMessage(message) {
  const entry = {
    direction: 'system',
    target: 'SYSTEM',
    message: { type: 'system', content: message },
    timestamp: new Date().toLocaleTimeString()
  };

  messageLog.unshift(entry);
  renderLog();
}

// Render message log
function renderLog() {
  const container = document.getElementById('messageLog');

  if (messageLog.length === 0) {
    container.innerHTML = '<div class="empty-state">No messages yet</div>';
    return;
  }

  container.innerHTML = messageLog.map(entry => {
    const directionClass = entry.direction === 'broadcast' ? 'broadcast' : entry.direction;
    const directionText = entry.direction === 'sent' ? `Sent to ${entry.target}` :
                         entry.direction === 'broadcast' ? `Broadcast to ${entry.target}` :
                         entry.direction === 'system' ? 'System' :
                         `Received from ${entry.target}`;

    return `
      <div class="log-entry ${directionClass}">
        <div class="log-header">
          <span class="log-direction ${directionClass}">${directionText}</span>
          <span class="log-timestamp">${entry.timestamp}</span>
        </div>
        <div class="log-content">${JSON.stringify(entry.message, null, 2)}</div>
      </div>
    `;
  }).join('');

  document.getElementById('messageCount').textContent = messageLog.length;
}

// Update statistics
function updateStats() {
  document.getElementById('sentCount').textContent = stats.sent;
  document.getElementById('receivedCount').textContent = stats.received;
  document.getElementById('broadcastCount').textContent = stats.broadcast;
}

// Update window count
function updateWindowCount() {
  document.getElementById('windowCount').textContent = windowList.length + 1; // +1 for this window
}

// Clear log
function clearLog() {
  messageLog = [];
  renderLog();
}

// Show notification
function showNotification(message) {
  console.log('Notification:', message);
}
