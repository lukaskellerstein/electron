// State
let myWindowId = null;
let windowList = [];
let messageLog = [];
let stats = {
  directMessages: 0,
  relayMessages: 0,
  latencies: []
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
  // Window ID assigned
  window.electronAPI.onWindowIdAssigned(({ windowId }) => {
    myWindowId = windowId;
    document.getElementById('windowId').textContent = `Window ID: ${windowId}`;
  });

  // Window list updated
  window.electronAPI.onWindowListUpdated((windows) => {
    windowList = windows.filter(id => id !== myWindowId);
    updateWindowList();
    updateStats();
  });

  // Direct channel ready (MessagePort)
  window.electronAPI.onDirectChannelReady((event) => {
    if (event.type === 'connected') {
      logMessage('system', `✅ Direct MessagePort connection established with ${event.peerId}`);
      updateConnections();
    } else if (event.type === 'message') {
      stats.directMessages++;
      logMessage('direct', `From ${event.peerId}: ${JSON.stringify(event.data)}`, event.peerId);
      updateStats();
    }
  });

  // Relay messages
  window.electronAPI.onMessageViaRelay(({ senderId, message }) => {
    stats.relayMessages++;
    logMessage('relay', `From ${senderId}: ${JSON.stringify(message)}`, senderId);
    updateStats();
  });
}

// Create child window
function createChildWindow() {
  window.electronAPI.createWindow('child');
  logMessage('system', 'Creating new child window...');
}

// Refresh window list
async function refreshWindowList() {
  const windows = await window.electronAPI.getWindowList();
  windowList = windows.filter(id => id !== myWindowId);
  updateWindowList();
  updateStats();
}

// Update window list UI
function updateWindowList() {
  const container = document.getElementById('windowList');
  const select = document.getElementById('targetWindow');

  if (windowList.length === 0) {
    container.innerHTML = '<div class="empty-state">No other windows yet</div>';
    select.innerHTML = '<option value="">-- No windows available --</option>';
    return;
  }

  container.innerHTML = windowList.map(windowId => `
    <div class="window-item">
      <div class="window-item-info">
        <div class="window-item-id">${windowId}</div>
      </div>
      <div class="window-item-actions">
        <button class="btn-primary" onclick="connectToWindow('${windowId}')">Connect MessagePort</button>
      </div>
    </div>
  `).join('');

  select.innerHTML = '<option value="">-- Select Window --</option>' +
    windowList.map(id => `<option value="${id}">${id}</option>`).join('');
}

// Update active connections
function updateConnections() {
  const connections = window.electronAPI.getActiveConnections();
  const container = document.getElementById('connectionsList');

  if (connections.length === 0) {
    container.innerHTML = '<div class="empty-state">No direct connections established</div>';
    return;
  }

  container.innerHTML = connections.map(peerId => `
    <div class="connection-item">
      <strong>✅ Connected to ${peerId}</strong>
    </div>
  `).join('');

  document.getElementById('activeConnections').textContent = connections.length;
}

// Connect to window via MessagePort
function connectToWindow(targetWindowId) {
  window.electronAPI.requestDirectChannel(targetWindowId);
  logMessage('system', `Requesting MessagePort connection to ${targetWindowId}...`);
}

// Send via MessagePort
function sendViaMessagePort() {
  const targetId = document.getElementById('targetWindow').value;
  const content = document.getElementById('messageContent').value;

  if (!targetId) {
    alert('Please select a target window');
    return;
  }

  if (!content.trim()) {
    alert('Please enter a message');
    return;
  }

  const message = {
    type: 'user-message',
    content,
    timestamp: Date.now()
  };

  const sent = window.electronAPI.sendViaMessagePort(targetId, message);

  if (sent) {
    stats.directMessages++;
    logMessage('direct-sent', `To ${targetId}: ${content}`, targetId);
    updateStats();
    document.getElementById('messageContent').value = '';
  } else {
    alert(`No MessagePort connection to ${targetId}. Connect first!`);
  }
}

// Send via relay
function sendViaRelay() {
  const targetId = document.getElementById('targetWindow').value;
  const content = document.getElementById('messageContent').value;

  if (!targetId) {
    alert('Please select a target window');
    return;
  }

  if (!content.trim()) {
    alert('Please enter a message');
    return;
  }

  const message = {
    type: 'user-message',
    content,
    timestamp: Date.now()
  };

  window.electronAPI.sendViaRelay(targetId, message);

  stats.relayMessages++;
  logMessage('relay-sent', `To ${targetId}: ${content}`, targetId);
  updateStats();
  document.getElementById('messageContent').value = '';
}

// Test MessagePort performance
async function testMessagePort() {
  const targetId = document.getElementById('targetWindow').value;
  const count = parseInt(document.getElementById('messageCount').value);

  if (!targetId) {
    alert('Please select a target window');
    return;
  }

  const connections = window.electronAPI.getActiveConnections();
  if (!connections.includes(targetId)) {
    alert(`No MessagePort connection to ${targetId}. Connect first!`);
    return;
  }

  logMessage('system', `Starting MessagePort performance test: ${count} messages...`);

  const startTime = performance.now();

  for (let i = 0; i < count; i++) {
    window.electronAPI.sendViaMessagePort(targetId, {
      type: 'perf-test',
      index: i,
      timestamp: Date.now()
    });
  }

  const endTime = performance.now();
  const duration = endTime - startTime;
  const avgTime = duration / count;

  displayPerformanceResults('MessagePort', count, duration, avgTime);
  stats.directMessages += count;
  updateStats();
}

// Test relay performance
async function testRelay() {
  const targetId = document.getElementById('targetWindow').value;
  const count = parseInt(document.getElementById('messageCount').value);

  if (!targetId) {
    alert('Please select a target window');
    return;
  }

  logMessage('system', `Starting Relay performance test: ${count} messages...`);

  const startTime = performance.now();

  for (let i = 0; i < count; i++) {
    window.electronAPI.sendViaRelay(targetId, {
      type: 'perf-test',
      index: i,
      timestamp: Date.now()
    });
  }

  const endTime = performance.now();
  const duration = endTime - startTime;
  const avgTime = duration / count;

  displayPerformanceResults('Relay', count, duration, avgTime);
  stats.relayMessages += count;
  updateStats();
}

// Display performance results
function displayPerformanceResults(method, count, duration, avgTime) {
  const container = document.getElementById('performanceResults');

  const html = `
    <div class="perf-result ${method === 'MessagePort' ? 'direct' : 'relay'}">
      <h3>${method} Performance</h3>
      <p><strong>Messages sent:</strong> ${count}</p>
      <p><strong>Total time:</strong> ${duration.toFixed(2)}ms</p>
      <p><strong>Average per message:</strong> ${avgTime.toFixed(4)}ms</p>
      <p><strong>Messages/second:</strong> ${(1000 / avgTime).toFixed(0)}</p>
    </div>
  `;

  container.innerHTML = html + container.innerHTML;
}

// Log message
function logMessage(type, message, peerId = null) {
  const entry = {
    type,
    message,
    peerId,
    timestamp: new Date().toLocaleTimeString()
  };

  messageLog.unshift(entry);
  if (messageLog.length > 50) messageLog = messageLog.slice(0, 50);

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
    const typeClass = entry.type.includes('direct') ? 'direct' :
                     entry.type.includes('relay') ? 'relay' :
                     entry.type === 'system' ? 'system' : '';

    return `
      <div class="log-entry ${typeClass}">
        <div class="log-header">
          <span class="log-direction ${typeClass}">[${entry.type}]</span>
          <span class="log-timestamp">${entry.timestamp}</span>
        </div>
        <div class="log-content">${entry.message}</div>
      </div>
    `;
  }).join('');
}

// Update statistics
function updateStats() {
  document.getElementById('directMessages').textContent = stats.directMessages;
  document.getElementById('relayMessages').textContent = stats.relayMessages;
  document.getElementById('activeConnections').textContent = window.electronAPI.getActiveConnections().length;

  if (stats.latencies.length > 0) {
    const avg = stats.latencies.reduce((a, b) => a + b, 0) / stats.latencies.length;
    document.getElementById('avgLatency').textContent = avg.toFixed(2) + 'ms';
  }
}
