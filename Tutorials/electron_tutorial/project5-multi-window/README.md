# Project 5: Multi-Window Manager

## Overview
A comprehensive multi-window application demonstrating window lifecycle management and inter-window communication.

## Key Concepts
- Creating child windows
- Modal windows
- Parent-child window relationships
- Inter-window communication
- Window state management
- Single-instance windows
- Window tracking with Map

## Installation

```bash
npm install
```

## Running the App

```bash
npm start
```

## Features

### Window Management
- Create multiple window types (Editor, Settings, Dashboard)
- Modal dialogs (blocks parent window)
- Single-instance windows (Settings - only one can be open)
- Track all open windows
- Focus and close windows from main window
- Parent-child relationships

### Communication Patterns
1. **Broadcast**: Send message to all windows
2. **Direct messaging**: Send to specific window by ID
3. **Bidirectional**: Windows can send back to main window

### Window Types
- **Main Window**: Control center, manages other windows
- **Editor Window**: Text editor with content sharing
- **Settings Window**: Single-instance configuration window
- **Modal Dialog**: Blocks parent until closed

## Project Structure
```
multi-window-manager/
├── package.json
├── main.js              # Main process with window management
├── preload.js           # IPC bridge
└── windows/
    ├── main.html        # Main control window
    ├── main.js
    ├── editor.html      # Editor window
    ├── editor.js
    ├── settings.html    # Settings window
    ├── settings.js
    └── styles.css       # Shared styles
```

## Usage

1. **Create Windows**: Use buttons in main window to create different window types
2. **Send Messages**: Type a message and broadcast to all windows
3. **Editor Content**: Write in editor and send content to main window
4. **Settings**: Apply settings and broadcast changes
5. **Manage Windows**: Focus or close windows from the main window

## Technical Highlights
- Uses Map to track all windows
- Prevents duplicate single-instance windows
- Automatic window list updates
- Clean window lifecycle management
- Secure IPC communication
