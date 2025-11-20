// Chart instances
let cpuChart = null;
let memoryChart = null;

// Data arrays
const cpuData = [];
const maxDataPoints = 60;

// Initialize charts
function initCharts() {
  // CPU Chart
  const cpuCtx = document.getElementById("cpuChart").getContext("2d");
  cpuChart = new Chart(cpuCtx, {
    type: "line",
    data: {
      labels: Array(maxDataPoints).fill(""),
      datasets: [
        {
          label: "CPU Usage %",
          data: cpuData,
          borderColor: "#667eea",
          backgroundColor: "rgba(102, 126, 234, 0.1)",
          borderWidth: 2,
          fill: true,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            callback: (value) => value + "%",
          },
        },
        x: {
          display: false,
        },
      },
    },
  });

  // Memory Chart (Doughnut)
  const memCtx = document.getElementById("memoryChart").getContext("2d");
  memoryChart = new Chart(memCtx, {
    type: "doughnut",
    data: {
      labels: ["Used", "Free"],
      datasets: [
        {
          data: [0, 100],
          backgroundColor: ["#764ba2", "#e2e8f0"],
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });
}

// Format uptime
function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);

  return parts.join(" ") || "< 1m";
}

// Check for alerts
function checkAlerts(data) {
  const alertsContainer = document.getElementById("alerts");
  const memUsage = parseFloat(data.memoryUsage);
  const cpuUsage = parseFloat(data.cpuUsage);

  let alerts = [];

  if (memUsage > 80) {
    alerts.push({
      type: "alert",
      message: `High memory usage: ${memUsage}%`,
    });
  } else if (memUsage > 60) {
    alerts.push({
      type: "warning",
      message: `Memory usage: ${memUsage}%`,
    });
  }

  if (cpuUsage > 80) {
    alerts.push({
      type: "alert",
      message: `High CPU usage: ${cpuUsage}%`,
    });
  }

  if (alerts.length === 0) {
    alertsContainer.innerHTML = '<p class="alert-placeholder">No alerts</p>';
  } else {
    alertsContainer.innerHTML = alerts
      .map(
        (alert) =>
          `<div class="alert ${alert.type}">${alert.message}</div>`
      )
      .join("");
  }
}

// Update UI with system data
function updateUI(data) {
  // Update header
  document.getElementById("hostname").textContent = data.hostname;

  // Update CPU
  document.getElementById("cpuValue").textContent = `${data.cpuUsage}%`;
  document.getElementById("cpuModel").textContent = data.cpuModel;
  document.getElementById("cpuCount").textContent = `${data.cpuCount} cores`;

  // Update CPU chart
  cpuData.push(parseFloat(data.cpuUsage));
  if (cpuData.length > maxDataPoints) {
    cpuData.shift();
  }
  cpuChart.update("none");

  // Update Memory
  document.getElementById("memoryValue").textContent = `${data.memoryUsage}%`;
  document.getElementById(
    "memoryUsed"
  ).textContent = `${data.usedMemory} GB used`;
  document.getElementById(
    "memoryTotal"
  ).textContent = `of ${data.totalMemory} GB total`;

  // Update memory chart
  memoryChart.data.datasets[0].data = [
    parseFloat(data.memoryUsage),
    100 - parseFloat(data.memoryUsage),
  ];
  memoryChart.update("none");

  // Update system info
  document.getElementById("platform").textContent = data.platform;
  document.getElementById("arch").textContent = data.arch;
  document.getElementById("uptime").textContent = formatUptime(data.uptime);
  document.getElementById("freeMem").textContent = `${data.freeMemory} GB`;

  // Check for alerts
  checkAlerts(data);
}

// Initialize
initCharts();

// Listen for system updates
window.electronAPI.onSystemUpdate((data) => {
  updateUI(data);
});
