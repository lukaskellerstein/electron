# Quick Start Guide

This guide will get you up and running with any example in under 5 minutes.

## Prerequisites

Make sure you have installed:
- Node.js (v18 or higher)
- npm (v9 or higher)

Check your versions:
```bash
node --version
npm --version
```

## Running an Example

### Step 1: Choose an Example

Pick one of the examples:
- `example-1-basic` - Start here if you're new
- `example-2-ipc` - Learn IPC communication
- `example-3-webworkers` - Understand Web Workers
- `example-4-ai-webworker` - AI chat with Web Workers
- `example-5-ai-api` - AI chat with API process

### Step 2: Navigate and Install

```bash
cd example-1-basic  # or any other example
npm install
```

Installation takes about 1-2 minutes.

### Step 3: Run

```bash
npm run dev
```

This will:
1. Start Vite dev server on http://localhost:5173
2. Launch Electron application
3. Open DevTools automatically (in development mode)

## Example-Specific Setup

### Examples 4 & 5 (AI Examples)

You'll need an Anthropic API key:

1. Visit https://console.anthropic.com/
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key (starts with `sk-ant-`)
6. When the app loads, paste your API key in the input field

**Note:** Your API key is only stored in memory and never saved to disk.

## Stopping the Application

- **macOS/Linux:** Press `Ctrl+C` in the terminal
- **Windows:** Press `Ctrl+C` in the command prompt
- Or simply close the Electron window

## What to Expect

### Example 1: Basic Setup
You'll see a simple counter button. Click it to increment.

### Example 2: IPC Communication
- System information displayed automatically
- Click "Read package.json" to read a file
- Click "Write Test File" to create a test file

### Example 3: Web Workers
- UI counter updates continuously (proves non-blocking)
- Calculate Fibonacci numbers (try 35-40 for noticeable computation)
- Find prime numbers (try 10,000 to 100,000)
- Run 3-second task (UI stays responsive!)

### Example 4: AI Web Worker
1. Enter your Anthropic API key
2. Click "Initialize Agent"
3. Start chatting with Claude AI
4. Responses stream in real-time

### Example 5: AI API Process
1. Wait for "Connecting to AI Service..." to complete
2. Enter your Anthropic API key
3. Click "Initialize Service"
4. Start chatting with Claude AI
5. Notice "Running in separate API process" message

## Troubleshooting

### "EADDRINUSE: address already in use" (Example 5)

Port 3001 is already in use. Solutions:
1. Kill the process using port 3001
2. Or modify `electron/ai-server.js` to use a different port

### "Worker not found" Error

Make sure you're in the correct directory and ran `npm install`.

### Vite Dev Server Not Starting

Check if port 5173 is available:
```bash
# Linux/macOS
lsof -i :5173

# Windows
netstat -ano | findstr :5173
```

### API Key Errors (Examples 4 & 5)

- Ensure your API key is valid
- Check you have credits in your Anthropic account
- Verify your internet connection

## Building for Production

```bash
# Build React app
npm run build

# Create distributable
npm run build:electron
```

Distributables will be in the `dist/` directory.

## Next Steps

1. **Explore the Code**
   - Open files in your editor
   - Read through `CLAUDE.md` for detailed explanations
   - Modify components and see changes hot-reload

2. **Experiment**
   - Change UI styles in CSS files
   - Modify system prompts in AI examples
   - Add new features to examples

3. **Learn More**
   - Read the detailed `README.md`
   - Check out `CLAUDE.md` for deep dives
   - Visit official documentation links

## Common Questions

**Q: Can I use these examples as starting points for my own projects?**
A: Absolutely! That's exactly what they're designed for.

**Q: Do I need to complete all examples in order?**
A: It's recommended but not required. However, concepts build on each other.

**Q: Are the AI examples free to use?**
A: You'll need an Anthropic API key which requires credits. Check their pricing.

**Q: Can I deploy these apps?**
A: Yes! Use `npm run build:electron` to create installers for your platform.

**Q: What if I want to use a different AI provider?**
A: Modify the worker/API code to use a different SDK (OpenAI, Cohere, etc.)

## Getting Help

- Check `CLAUDE.md` for detailed explanations
- Read `README.md` for architecture overview
- Visit Electron docs: https://www.electronjs.org/docs
- Visit React docs: https://react.dev/

## Tips for Success

1. **Start Simple**: Begin with Example 1, even if you want AI features
2. **Read the Code**: Understanding is more valuable than just running
3. **Experiment**: Break things, fix them, learn from errors
4. **Use DevTools**: Chrome DevTools is your best debugging friend
5. **Check Console**: Errors and logs appear in both terminal and DevTools

---

**Ready to start? Pick an example and run `npm run dev`!**
