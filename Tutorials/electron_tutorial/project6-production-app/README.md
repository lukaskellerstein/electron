# Project 6: Production-Ready App

## Overview
A complete production-ready Electron application with build configuration, auto-updates, and multi-platform distribution support.

## Key Concepts
- App packaging with electron-builder
- Code signing preparation
- Auto-updates configuration
- Platform-specific builds (DMG, NSIS, AppImage)
- Professional UI and error handling
- Application menus and shortcuts
- Production-ready architecture

## Installation

```bash
npm install
```

## Running the App

### Development Mode
```bash
npm start
```

### Development with Logging
```bash
npm run dev
```

## Building for Production

### Build for Current Platform
```bash
npm run build
```

### Build for Specific Platforms
```bash
npm run build:mac      # Build for macOS
npm run build:win      # Build for Windows
npm run build:linux    # Build for Linux
npm run build:all      # Build for all platforms
```

### Distribution
```bash
npm run dist           # Build without publishing
npm run release        # Build and publish to GitHub releases
```

## Features

### Production Features
- ✅ Auto-updates via electron-updater
- ✅ Platform-specific installers (DMG, NSIS, AppImage, DEB)
- ✅ Code signing ready (configure certificates)
- ✅ Professional application menu
- ✅ Multi-platform support (macOS, Windows, Linux)
- ✅ Universal builds (Intel + Apple Silicon on macOS)
- ✅ Production-ready error handling
- ✅ Proper window lifecycle management

### UI Features
- Modern gradient design
- Responsive layout
- System information display
- About modal
- Update status indicator
- Professional footer with status

## Build Configuration

### Targets

**macOS:**
- DMG installer (x64 and arm64)
- ZIP archive (x64 and arm64)

**Windows:**
- NSIS installer (x64 and ia32)
- Portable executable (x64)

**Linux:**
- AppImage (portable)
- DEB package (Debian/Ubuntu)

### Auto-Updates

Configured to use GitHub releases. To enable:

1. Create a GitHub repository
2. Update `package.json` with your repository details:
   ```json
   "build": {
     "publish": {
       "provider": "github",
       "owner": "your-username",
       "repo": "your-repo-name"
     }
   }
   ```
3. Generate a GitHub personal access token
4. Set environment variable: `export GH_TOKEN="your-token"`
5. Run `npm run release`

### Code Signing

#### macOS
Requires:
- Apple Developer Account ($99/year)
- Developer ID Application certificate
- For distribution outside Mac App Store

Configure in package.json or use environment variables:
```bash
export APPLE_ID="your@email.com"
export APPLE_ID_PASSWORD="app-specific-password"
```

#### Windows
Requires:
- Code signing certificate from DigiCert, Sectigo, or similar
- Configure certificate file and password

```bash
export CSC_LINK="path/to/certificate.pfx"
export CSC_KEY_PASSWORD="certificate-password"
```

## Project Structure

```
project6-production-app/
├── package.json              # Dependencies and build config
├── src/
│   ├── main/
│   │   ├── main.js          # Main process entry
│   │   ├── updater.js       # Auto-updater logic
│   │   └── menu.js          # Application menu
│   ├── preload/
│   │   └── preload.js       # Preload script
│   └── renderer/
│       ├── index.html       # UI structure
│       ├── styles.css       # Styling
│       └── app.js           # Frontend logic
├── build/                    # Build resources (icons, etc.)
├── assets/                   # Application assets
└── dist/                     # Built applications (gitignored)
```

## Output Files

After building, find your distributables in the `dist/` directory:

### macOS
- `My Production App-1.0.0.dmg` - Installer
- `My Production App-1.0.0-mac.zip` - Portable (x64)
- `My Production App-1.0.0-arm64-mac.zip` - Portable (Apple Silicon)

### Windows
- `My Production App Setup 1.0.0.exe` - NSIS Installer
- `My Production App 1.0.0.exe` - Portable

### Linux
- `My Production App-1.0.0.AppImage` - Portable
- `my-production-app_1.0.0_amd64.deb` - Debian/Ubuntu package

## Distribution Checklist

Before releasing:

- [ ] Version number updated in package.json
- [ ] All features tested in development
- [ ] Icons created for all platforms
- [ ] Build succeeds on all target platforms
- [ ] Installation tested on each platform
- [ ] Code signed (if certificates available)
- [ ] Auto-update tested
- [ ] Release notes written
- [ ] README and documentation updated
- [ ] License file included

## Testing Builds

1. **Build the app**: `npm run build`
2. **Install on target OS**: Run the installer
3. **Test all features**: Ensure everything works as expected
4. **Check auto-updates**: Publish a new version and verify update detection

## Troubleshooting

### Build fails
- Check that all dependencies are installed: `npm install`
- Verify Node.js and npm versions are compatible
- Check console for specific error messages

### Icons not appearing
- Verify icon files exist in `build/` directory
- Check icon paths in package.json
- Ensure icons are in correct format (.icns for macOS, .ico for Windows, .png for Linux)

### Auto-update not working
- Verify publish configuration in package.json
- Check GitHub token permissions
- Ensure latest.yml exists in release assets
- Check console for error messages

### Code signing fails
- Verify certificate is installed correctly
- Check certificate password
- Ensure certificate is not expired
- Verify environment variables are set

## Security

This project follows Electron security best practices:
- ✅ `contextIsolation: true`
- ✅ `nodeIntegration: false`
- ✅ `sandbox: true`
- ✅ Content Security Policy
- ✅ Preload script for safe IPC
- ✅ No remote content loading
- ✅ Input validation

## Next Steps

After completing this project:

1. **Customize**: Update branding, colors, and content
2. **Add Features**: Implement your application logic
3. **Test**: Thoroughly test on all target platforms
4. **Sign**: Set up code signing certificates
5. **Distribute**: Publish to your chosen platform
6. **Monitor**: Set up analytics and crash reporting

## Resources

- [electron-builder Documentation](https://www.electron.build/)
- [Electron Security Checklist](https://www.electronjs.org/docs/tutorial/security)
- [Auto-Update Guide](https://www.electron.build/auto-update)
- [Code Signing Guide](https://www.electron.build/code-signing)

## Technologies Used

- **Electron**: v39.1.0
- **electron-builder**: v24.9.1
- **electron-updater**: v6.1.7

## License

MIT License - Customize for your application
