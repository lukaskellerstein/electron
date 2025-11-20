# Project 1: Hello World App

## Overview
A simple Electron application demonstrating the basic structure and process architecture.

## Key Concepts
- Main process vs Renderer process
- BrowserWindow creation
- Preload scripts and contextBridge
- Security settings (contextIsolation, nodeIntegration)
- App lifecycle events

## Installation

```bash
npm install
```

## Running the App

```bash
npm start
```

## Project Structure
```
hello-electron/
├── package.json
├── main.js          # Main process
├── preload.js       # Bridge between main and renderer
└── index.html       # Renderer process UI
```

## What You'll See
A gradient window displaying:
- Platform information
- Node.js version
- Chrome version
- Electron version
