# Project 3: System Monitor

## Overview
A real-time system monitoring application displaying CPU usage, memory usage, and system information.

## Key Concepts
- Using Node.js system modules (os module)
- Real-time data updates with intervals
- Charts and visualization (Chart.js)
- System tray icons
- IPC for continuous data streaming

## Installation

```bash
npm install
```

**Note**: Chart.js is installed as a local dependency and loaded from `node_modules` to comply with Content Security Policy.

## Running the App

```bash
npm start
```

## Features
- Real-time CPU usage monitoring with line chart
- Memory usage visualization with doughnut chart
- System information display (platform, uptime, hostname)
- Alert system for high resource usage
- System tray integration
- Hide to tray functionality

## Project Structure
```
system-monitor/
├── package.json
└── src/
    ├── main.js      # Main process with monitoring logic
    ├── preload.js   # IPC bridge
    ├── index.html   # UI structure
    ├── styles.css   # Styling
    └── app.js       # Chart initialization and updates
```

## Technologies
- Electron
- Chart.js for data visualization
- Node.js `os` module for system metrics
