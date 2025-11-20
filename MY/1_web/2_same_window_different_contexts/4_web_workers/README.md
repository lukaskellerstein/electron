## Web Workers Example

This example demonstrates how to use **Web Workers** to offload CPU-intensive tasks to background threads, keeping the main UI thread responsive.

## Overview

Web Workers run JavaScript in separate threads, allowing you to:
- Perform heavy computations without blocking the UI
- Maintain smooth user experience during intensive operations
- Utilize multi-core processors effectively
- Separate concerns between UI and computation

## Key Concepts

### What are Web Workers?

**Web Workers** provide a way to run JavaScript in background threads. The worker thread can perform tasks without interfering with the user interface.

### Worker Types

1. **Dedicated Workers**: One-to-one relationship with the page that created it
2. **Shared Workers**: Can be accessed by multiple scripts (not demonstrated here)
3. **Service Workers**: Act as proxy servers (see `5_service_worker` example)

This example uses **Dedicated Workers**.

### Communication Pattern

```javascript
// Main Thread
const worker = new Worker('worker.js');

// Send message to worker
worker.postMessage({ type: 'TASK', data: someData });

// Receive message from worker
worker.onmessage = (event) => {
    console.log('Result:', event.data);
};

// Handle errors
worker.onerror = (error) => {
    console.error('Worker error:', error);
};

// Terminate worker
worker.terminate();
```

```javascript
// Worker Thread (worker.js)
self.onmessage = (event) => {
    const { type, data } = event.data;

    // Process task
    const result = processData(data);

    // Send result back
    self.postMessage({ result });
};
```

## Project Structure

```
4_web_workers/
├── index.html          # Main UI
├── main.js             # Main thread logic
├── math-worker.js      # Mathematical computations worker
├── image-worker.js     # Image processing worker
├── data-worker.js      # Data analysis worker
└── README.md           # This file
```

## Running the Example

### Option 1: Local Server (Required for Workers)

Web Workers require HTTP/HTTPS protocol. Use a local server:

```bash
# Python 3
python3 -m http.server 8000

# Node.js
npx http-server -p 8000

# PHP
php -S localhost:8000
```

Then open: `http://localhost:8000`

### Option 2: VS Code Live Server

Install Live Server extension and click "Go Live" button.

**Note**: Opening the HTML file directly (`file://`) will NOT work due to CORS restrictions on workers.

## Features Demonstrated

### 1. Math Worker

**Purpose**: CPU-intensive mathematical calculations

**Tasks**:
- **Prime Numbers**: Find first N prime numbers using trial division
- **Fibonacci**: Calculate Fibonacci sequence recursively

**Key Concepts**:
- Pure computation with no DOM access
- Progress reporting during long calculations
- Cancellation and worker restart

**Example**:
```javascript
mathWorker.postMessage({
    type: 'PRIME',
    count: 10000
});

mathWorker.onmessage = (event) => {
    const { type, result, progress } = event.data;

    if (type === 'PROGRESS') {
        updateProgressBar(progress);
    } else if (type === 'RESULT') {
        displayPrimes(result.primes);
    }
};
```

### 2. Image Worker

**Purpose**: Image processing operations

**Tasks**:
- **Grayscale**: Convert to grayscale using luminosity method
- **Blur**: Apply box blur filter (3x3 kernel)
- **Invert**: Invert all color channels

**Key Concepts**:
- Working with binary data (`Uint8ClampedArray`)
- Pixel-by-pixel processing
- Progress reporting for large images
- Transferable objects (could be optimized further)

**Example**:
```javascript
const imageData = generateImageData(500, 500);

imageWorker.postMessage({
    type: 'GRAYSCALE',
    imageData: imageData,
    width: 500,
    height: 500
});
```

### 3. Data Worker

**Purpose**: Large dataset operations

**Tasks**:
- **Sort**: QuickSort on large arrays
- **Filter**: Filter data by threshold value
- **Analyze**: Statistical analysis (mean, median, std dev)

**Key Concepts**:
- Array operations on large datasets
- Statistical computations
- Progress reporting for long operations

**Example**:
```javascript
const data = Array.from({ length: 100000 }, () => Math.random() * 1000);

dataWorker.postMessage({
    type: 'ANALYZE',
    data: data
});
```

### 4. Performance Comparison

**Demonstrates**:
- **Without Workers**: Main thread blocks, UI freezes
- **With Workers**: UI remains responsive, background processing

**Try it**:
1. Click "Calculate Primes (Blocking)" - Notice UI freezes
2. Click "Calculate Primes (Non-blocking)" - UI stays responsive

## Worker Lifecycle

### 1. Creation

```javascript
const worker = new Worker('worker.js');
```

**Important**:
- Worker URL is relative to HTML page, not the script
- Workers must be same-origin (CORS applies)
- Workers are heavyweight - don't create hundreds

### 2. Communication

```javascript
// Send to worker
worker.postMessage(data);

// Receive from worker
worker.onmessage = (event) => {
    console.log(event.data);
};
```

### 3. Error Handling

```javascript
worker.onerror = (error) => {
    console.error('Worker error:', error.message);
    console.error('File:', error.filename);
    console.error('Line:', error.lineno);
};
```

### 4. Termination

```javascript
// From main thread
worker.terminate();

// From worker thread
self.close();
```

## Worker Limitations

### What Workers CANNOT Do

1. **No DOM Access**: Cannot manipulate document/window
2. **No Direct Parent Access**: No access to parent window objects
3. **Same-Origin Only**: Must be served from same origin
4. **Limited APIs**: Not all browser APIs available

```javascript
// ❌ These DON'T work in workers
document.getElementById('myDiv');
window.alert('Hello');
localStorage.setItem('key', 'value');

// ✅ These DO work in workers
console.log('Hello');
setTimeout(() => {}, 1000);
fetch('https://api.example.com');
```

### What Workers CAN Do

1. **Pure Computation**: Math, data processing, algorithms
2. **XMLHttpRequest/Fetch**: Network requests
3. **IndexedDB**: Client-side database
4. **WebSockets**: Real-time communication
5. **Import Scripts**: `importScripts('lib.js')`

## Performance Considerations

### 1. Message Passing Overhead

Data is **copied** between main thread and worker (structured clone algorithm):

```javascript
// ❌ Slow for large data
const largeArray = new Array(1000000);
worker.postMessage(largeArray); // Copies entire array!
```

### 2. Transferable Objects

For large binary data, use transferable objects (zero-copy transfer):

```javascript
// ✅ Fast - transfers ownership
const buffer = new ArrayBuffer(1000000);
worker.postMessage({ buffer }, [buffer]);
// buffer is now empty in main thread!
```

### 3. Worker Reuse

```javascript
// ❌ Creating worker for each task
function doTask() {
    const worker = new Worker('worker.js');
    worker.postMessage(data);
    worker.onmessage = () => worker.terminate();
}

// ✅ Reuse worker
const worker = new Worker('worker.js');
function doTask() {
    worker.postMessage(data);
}
```

### 4. Worker Pool

For parallel processing, create a pool of workers:

```javascript
class WorkerPool {
    constructor(workerUrl, poolSize) {
        this.workers = Array.from(
            { length: poolSize },
            () => new Worker(workerUrl)
        );
        this.taskQueue = [];
        this.freeWorkers = [...this.workers];
    }

    execute(task) {
        return new Promise((resolve) => {
            if (this.freeWorkers.length > 0) {
                const worker = this.freeWorkers.pop();
                worker.postMessage(task);
                worker.onmessage = (event) => {
                    resolve(event.data);
                    this.freeWorkers.push(worker);
                    this.processQueue();
                };
            } else {
                this.taskQueue.push({ task, resolve });
            }
        });
    }

    processQueue() {
        if (this.taskQueue.length > 0 && this.freeWorkers.length > 0) {
            const { task, resolve } = this.taskQueue.shift();
            this.execute(task).then(resolve);
        }
    }
}

// Usage
const pool = new WorkerPool('worker.js', 4);
pool.execute({ type: 'TASK', data: data1 });
pool.execute({ type: 'TASK', data: data2 });
```

## Real-World Use Cases

### 1. Data Processing

- **CSV/JSON Parsing**: Parse large files without freezing UI
- **Data Transformation**: Clean and transform datasets
- **Statistical Analysis**: Calculate metrics on large datasets

### 2. Image/Video Processing

- **Filters**: Apply effects to images
- **Compression**: Encode/decode media
- **Computer Vision**: Face detection, object recognition

### 3. Cryptography

- **Hashing**: SHA-256, bcrypt password hashing
- **Encryption**: Encrypt/decrypt data
- **Key Generation**: Generate secure keys

### 4. Gaming

- **Physics Simulation**: Calculate collisions, movement
- **AI Pathfinding**: A* algorithm for NPCs
- **Procedural Generation**: Generate game worlds

### 5. Text Processing

- **Syntax Highlighting**: Parse and highlight code
- **Spell Checking**: Check large documents
- **Search Indexing**: Build search indices

## Best Practices

### 1. Keep Workers Focused

```javascript
// ✅ Good - Specific purpose
const mathWorker = new Worker('math-worker.js');
const imageWorker = new Worker('image-worker.js');

// ❌ Bad - One worker for everything
const megaWorker = new Worker('do-everything-worker.js');
```

### 2. Validate Messages

```javascript
// Worker
self.onmessage = (event) => {
    const { type, data } = event.data;

    // ✅ Validate input
    if (!type || !data) {
        self.postMessage({ error: 'Invalid message format' });
        return;
    }

    switch (type) {
        case 'TASK':
            processTask(data);
            break;
        default:
            self.postMessage({ error: `Unknown type: ${type}` });
    }
};
```

### 3. Report Progress

```javascript
// Worker
function longTask(data) {
    const total = data.length;

    for (let i = 0; i < total; i++) {
        processItem(data[i]);

        // Report progress every 10%
        if (i % Math.floor(total / 10) === 0) {
            self.postMessage({
                type: 'PROGRESS',
                progress: Math.floor((i / total) * 100)
            });
        }
    }

    self.postMessage({
        type: 'COMPLETE',
        result: result
    });
}
```

### 4. Handle Errors Gracefully

```javascript
// Worker
self.onmessage = (event) => {
    try {
        const result = processTask(event.data);
        self.postMessage({ success: true, result });
    } catch (error) {
        self.postMessage({
            success: false,
            error: error.message
        });
    }
};

// Main thread
worker.onerror = (error) => {
    console.error('Worker error:', error);
    showErrorToUser(error.message);
    // Restart worker if needed
    worker.terminate();
    worker = new Worker('worker.js');
};
```

### 5. Cleanup

```javascript
// Always terminate workers when done
window.addEventListener('beforeunload', () => {
    worker.terminate();
});

// Or when component unmounts (React)
useEffect(() => {
    const worker = new Worker('worker.js');

    return () => {
        worker.terminate();
    };
}, []);
```

## Common Pitfalls

### 1. Trying to Access DOM

```javascript
// ❌ WRONG - Workers can't access DOM
self.onmessage = () => {
    document.getElementById('result').textContent = 'Done';
};

// ✅ CORRECT - Send message back
self.onmessage = () => {
    self.postMessage({ status: 'Done' });
};
```

### 2. File Protocol

```javascript
// ❌ Won't work with file:// protocol
// Must use http:// or https://
```

### 3. Not Handling Errors

```javascript
// ❌ Bad - Errors crash silently
const worker = new Worker('worker.js');
worker.postMessage(data);

// ✅ Good - Handle errors
const worker = new Worker('worker.js');
worker.onerror = (error) => console.error(error);
worker.postMessage(data);
```

### 4. Creating Too Many Workers

```javascript
// ❌ Bad - Creates 1000 workers!
for (let i = 0; i < 1000; i++) {
    const worker = new Worker('worker.js');
    worker.postMessage(i);
}

// ✅ Good - Use worker pool
const pool = new WorkerPool('worker.js', 4);
for (let i = 0; i < 1000; i++) {
    pool.execute({ data: i });
}
```

## Browser Compatibility

Web Workers are supported in all modern browsers:
- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Opera: Full support

## Learning Outcomes

After exploring this example, you should understand:

1. ✅ Why Web Workers are needed (UI responsiveness)
2. ✅ How to create and communicate with workers
3. ✅ Worker lifecycle (create, message, terminate)
4. ✅ What workers can and cannot do
5. ✅ How to report progress from workers
6. ✅ How to handle errors in workers
7. ✅ Performance considerations (message overhead)
8. ✅ Real-world use cases for workers
9. ✅ Best practices for worker usage
10. ✅ Difference between blocking and non-blocking code

## Next Steps

1. Try increasing the computation size and observe UI behavior
2. Implement a worker pool for parallel processing
3. Add transferable objects for image processing
4. Create custom workers for your own use cases
5. Experiment with SharedWorkers (multiple tabs)
6. Build a real application using workers

## Related Examples

- `3_iframe`: Different context, but synchronous communication
- `5_service_worker`: Special type of worker for PWAs
- `1_simple`: Same window communication (no workers)

## Additional Resources

- [MDN Web Workers API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
- [HTML5 Rocks: The Basics of Web Workers](https://www.html5rocks.com/en/tutorials/workers/basics/)
- [Web Workers Specification](https://html.spec.whatwg.org/multipage/workers.html)
