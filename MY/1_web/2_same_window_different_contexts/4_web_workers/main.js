// Worker management
let mathWorker = null;
let imageWorker = null;
let dataWorker = null;

// Statistics
const stats = {
    math: { completed: 0, totalTime: 0 },
    image: { completed: 0, totalTime: 0 },
    data: { completed: 0, totalTime: 0 }
};

// Initialize workers
function initWorkers() {
    // Create Math Worker
    mathWorker = new Worker('math-worker.js');
    mathWorker.onmessage = handleMathMessage;
    mathWorker.onerror = handleMathError;

    // Create Image Worker
    imageWorker = new Worker('image-worker.js');
    imageWorker.onmessage = handleImageMessage;
    imageWorker.onerror = handleImageError;

    // Create Data Worker
    dataWorker = new Worker('data-worker.js');
    dataWorker.onmessage = handleDataMessage;
    dataWorker.onerror = handleDataError;

    log('ALL', 'Workers initialized successfully');
}

// Logging function
function log(worker, message) {
    const logContent = document.getElementById('logContent');
    const time = new Date().toLocaleTimeString();
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerHTML = `
        <span class="log-time">${time}</span>
        <span class="log-worker">[${worker}]</span>
        <span class="log-message">${message}</span>
    `;
    logContent.insertBefore(entry, logContent.firstChild);
}

function clearLog() {
    document.getElementById('logContent').innerHTML = '';
}

// Math Worker Functions
let mathStartTime = 0;

function calculatePrimes() {
    const count = parseInt(document.getElementById('primeCount').value);
    log('MATH', `Finding first ${count} prime numbers...`);

    mathStartTime = Date.now();
    updateStatus('math', 'working', 'Calculating primes...');
    toggleButtons('math', true);

    mathWorker.postMessage({
        type: 'PRIME',
        count: count
    });
}

function calculateFibonacci() {
    log('MATH', 'Calculating Fibonacci(40)...');

    mathStartTime = Date.now();
    updateStatus('math', 'working', 'Calculating Fibonacci...');
    toggleButtons('math', true);

    mathWorker.postMessage({
        type: 'FIBONACCI',
        n: 40
    });
}

function handleMathMessage(event) {
    const { type, result, progress } = event.data;

    if (type === 'PROGRESS') {
        updateProgress('math', progress);
    } else if (type === 'RESULT') {
        const elapsed = Date.now() - mathStartTime;
        stats.math.completed++;
        stats.math.totalTime += elapsed;

        updateStatus('math', 'complete', `Completed in ${(elapsed / 1000).toFixed(2)}s`);
        updateProgress('math', 100);
        toggleButtons('math', false);

        // Display result
        const resultDiv = document.getElementById('mathResult');
        const resultValue = document.getElementById('mathResultValue');
        resultDiv.style.display = 'block';

        if (result.type === 'PRIME') {
            resultValue.textContent = `Found ${result.count} primes. Last prime: ${result.lastPrime}`;
            log('MATH', `Found ${result.count} primes in ${(elapsed / 1000).toFixed(2)}s`);
        } else if (result.type === 'FIBONACCI') {
            resultValue.textContent = `Fibonacci(${result.n}) = ${result.value}`;
            log('MATH', `Fibonacci(${result.n}) = ${result.value} in ${(elapsed / 1000).toFixed(2)}s`);
        }

        updateStats('math');

        setTimeout(() => {
            updateStatus('math', 'idle', 'Idle');
            updateProgress('math', 0);
        }, 2000);
    }
}

function handleMathError(error) {
    log('MATH', `Error: ${error.message}`);
    updateStatus('math', 'error', 'Error occurred');
    toggleButtons('math', false);
}

function cancelMathWorker() {
    mathWorker.terminate();
    mathWorker = new Worker('math-worker.js');
    mathWorker.onmessage = handleMathMessage;
    mathWorker.onerror = handleMathError;

    updateStatus('math', 'idle', 'Cancelled - Worker restarted');
    updateProgress('math', 0);
    toggleButtons('math', false);
    log('MATH', 'Worker cancelled and restarted');
}

// Image Worker Functions
let imageStartTime = 0;

function processImage(filter) {
    const size = parseInt(document.getElementById('imageSize').value);
    log('IMAGE', `Processing ${size}x${size} image with ${filter} filter...`);

    imageStartTime = Date.now();
    updateStatus('image', 'working', `Applying ${filter} filter...`);
    toggleButtons('image', true);

    // Generate random image data
    const imageData = generateImageData(size, size);

    imageWorker.postMessage({
        type: filter.toUpperCase(),
        imageData: imageData,
        width: size,
        height: size
    });
}

function generateImageData(width, height) {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.random() * 255;     // R
        data[i + 1] = Math.random() * 255; // G
        data[i + 2] = Math.random() * 255; // B
        data[i + 3] = 255;                 // A
    }
    return data;
}

function handleImageMessage(event) {
    const { type, imageData, width, height, progress } = event.data;

    if (type === 'PROGRESS') {
        updateProgress('image', progress);
    } else if (type === 'RESULT') {
        const elapsed = Date.now() - imageStartTime;
        stats.image.completed++;
        stats.image.totalTime += elapsed;

        updateStatus('image', 'complete', `Completed in ${(elapsed / 1000).toFixed(2)}s`);
        updateProgress('image', 100);
        toggleButtons('image', false);

        // Display processed image
        const canvas = document.getElementById('imageCanvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        const imgData = ctx.createImageData(width, height);
        imgData.data.set(imageData);
        ctx.putImageData(imgData, 0, 0);

        document.getElementById('imageResult').style.display = 'block';
        log('IMAGE', `Processed ${width}x${height} image in ${(elapsed / 1000).toFixed(2)}s`);

        updateStats('image');

        setTimeout(() => {
            updateStatus('image', 'idle', 'Idle');
            updateProgress('image', 0);
        }, 2000);
    }
}

function handleImageError(error) {
    log('IMAGE', `Error: ${error.message}`);
    updateStatus('image', 'error', 'Error occurred');
    toggleButtons('image', false);
}

function cancelImageWorker() {
    imageWorker.terminate();
    imageWorker = new Worker('image-worker.js');
    imageWorker.onmessage = handleImageMessage;
    imageWorker.onerror = handleImageError;

    updateStatus('image', 'idle', 'Cancelled - Worker restarted');
    updateProgress('image', 0);
    toggleButtons('image', false);
    log('IMAGE', 'Worker cancelled and restarted');
}

// Data Worker Functions
let dataStartTime = 0;

function sortData() {
    const size = parseInt(document.getElementById('dataSize').value);
    log('DATA', `Sorting array of ${size} random numbers...`);

    dataStartTime = Date.now();
    updateStatus('data', 'working', 'Sorting data...');
    toggleButtons('data', true);

    // Generate random data
    const data = Array.from({ length: size }, () => Math.floor(Math.random() * 1000000));

    dataWorker.postMessage({
        type: 'SORT',
        data: data
    });
}

function filterData() {
    const size = parseInt(document.getElementById('dataSize').value);
    log('DATA', `Filtering array of ${size} items...`);

    dataStartTime = Date.now();
    updateStatus('data', 'working', 'Filtering data...');
    toggleButtons('data', true);

    const data = Array.from({ length: size }, () => Math.floor(Math.random() * 1000));

    dataWorker.postMessage({
        type: 'FILTER',
        data: data,
        threshold: 500
    });
}

function analyzeData() {
    const size = parseInt(document.getElementById('dataSize').value);
    log('DATA', `Analyzing dataset of ${size} items...`);

    dataStartTime = Date.now();
    updateStatus('data', 'working', 'Analyzing data...');
    toggleButtons('data', true);

    const data = Array.from({ length: size }, () => Math.floor(Math.random() * 1000));

    dataWorker.postMessage({
        type: 'ANALYZE',
        data: data
    });
}

function handleDataMessage(event) {
    const { type, result, progress } = event.data;

    if (type === 'PROGRESS') {
        updateProgress('data', progress);
    } else if (type === 'RESULT') {
        const elapsed = Date.now() - dataStartTime;
        stats.data.completed++;
        stats.data.totalTime += elapsed;

        updateStatus('data', 'complete', `Completed in ${(elapsed / 1000).toFixed(2)}s`);
        updateProgress('data', 100);
        toggleButtons('data', false);

        // Display result
        const resultDiv = document.getElementById('dataResult');
        const resultValue = document.getElementById('dataResultValue');
        resultDiv.style.display = 'block';

        if (result.type === 'SORT') {
            resultValue.textContent = `Sorted ${result.count} items. Min: ${result.min}, Max: ${result.max}`;
            log('DATA', `Sorted ${result.count} items in ${(elapsed / 1000).toFixed(2)}s`);
        } else if (result.type === 'FILTER') {
            resultValue.textContent = `Filtered to ${result.count} items (${result.percentage.toFixed(1)}% match)`;
            log('DATA', `Filtered to ${result.count} items in ${(elapsed / 1000).toFixed(2)}s`);
        } else if (result.type === 'ANALYZE') {
            resultValue.textContent = `Mean: ${result.mean.toFixed(2)}, Median: ${result.median}, StdDev: ${result.stdDev.toFixed(2)}`;
            log('DATA', `Analysis complete in ${(elapsed / 1000).toFixed(2)}s`);
        }

        updateStats('data');

        setTimeout(() => {
            updateStatus('data', 'idle', 'Idle');
            updateProgress('data', 0);
        }, 2000);
    }
}

function handleDataError(error) {
    log('DATA', `Error: ${error.message}`);
    updateStatus('data', 'error', 'Error occurred');
    toggleButtons('data', false);
}

function cancelDataWorker() {
    dataWorker.terminate();
    dataWorker = new Worker('data-worker.js');
    dataWorker.onmessage = handleDataMessage;
    dataWorker.onerror = handleDataError;

    updateStatus('data', 'idle', 'Cancelled - Worker restarted');
    updateProgress('data', 0);
    toggleButtons('data', false);
    log('DATA', 'Worker cancelled and restarted');
}

// Performance Comparison Functions
function calculateWithoutWorker() {
    log('COMPARISON', 'Starting calculation on main thread (blocking)...');
    log('COMPARISON', '⚠️ Try clicking buttons or scrolling - UI will freeze!');

    // Disable button to show it's working
    const btn = document.querySelector('.comparison-item button.btn-secondary');
    btn.disabled = true;
    btn.textContent = 'Calculating... (UI Frozen)';

    // Use setTimeout to allow UI to update before blocking
    setTimeout(() => {
        const startTime = performance.now();

        console.log('Starting blocking calculation...');

        // This will block the UI - using Fibonacci instead for guaranteed slow calculation
        let result = 0;
        for (let i = 0; i < 45; i++) {
            result = fibonacci(i);
            if (i % 5 === 0) {
                console.log(`Fibonacci(${i}) = ${result}`);
            }
        }

        const elapsed = performance.now() - startTime;
        console.log(`Blocking calculation completed in ${elapsed}ms`);

        document.getElementById('noWorkerResult').style.display = 'block';
        document.getElementById('noWorkerTime').textContent = `${(elapsed / 1000).toFixed(2)}s (UI was BLOCKED! Final result: ${result})`;
        log('COMPARISON', `Main thread calculation completed in ${(elapsed / 1000).toFixed(2)}s`);
        log('COMPARISON', '✅ UI is responsive again!');

        btn.disabled = false;
        btn.textContent = 'Calculate Primes (Blocking)';
    }, 100);
}

// Recursive Fibonacci - very slow, guaranteed to block
function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

function calculateWithWorker() {
    log('COMPARISON', 'Starting calculation with worker (non-blocking)...');
    log('COMPARISON', '✅ Try clicking buttons or scrolling - UI stays responsive!');

    const btn = document.querySelectorAll('.comparison-item button.btn-primary')[0];
    btn.disabled = true;
    btn.textContent = 'Calculating... (UI Responsive)';

    const startTime = performance.now();

    const tempWorker = new Worker('math-worker.js');
    // Same workload as blocking version: Fibonacci up to 44
    tempWorker.postMessage({ type: 'FIBONACCI_RANGE', max: 44 });

    tempWorker.onmessage = (event) => {
        console.log('Worker message received:', event.data);

        // Only process RESULT messages, ignore PROGRESS
        if (event.data.type === 'RESULT') {
            const elapsed = performance.now() - startTime;
            document.getElementById('withWorkerResult').style.display = 'block';
            document.getElementById('withWorkerTime').textContent = `${(elapsed / 1000).toFixed(2)}s (UI remained responsive! Result: ${event.data.result})`;
            log('COMPARISON', `Worker calculation completed in ${(elapsed / 1000).toFixed(2)}s`);
            tempWorker.terminate();

            btn.disabled = false;
            btn.textContent = 'Calculate Primes (Non-blocking)';
        }
    };
}

function findPrimesSync(count) {
    const primes = [];
    let num = 2;

    while (primes.length < count) {
        let isPrime = true;

        // Intentionally inefficient: check ALL numbers, not just up to sqrt
        // This makes it MUCH slower and UI blocking more obvious
        for (let i = 2; i < num; i++) {
            if (num % i === 0) {
                isPrime = false;
                break;
            }
        }

        if (isPrime) {
            primes.push(num);
        }
        num++;
    }

    return primes.length;
}

// UI Helper Functions
function updateStatus(worker, status, message) {
    const statusEl = document.getElementById(`${worker}Status`);
    statusEl.className = `status ${status}`;
    statusEl.textContent = message;
}

function updateProgress(worker, percent) {
    const progressEl = document.getElementById(`${worker}Progress`);
    progressEl.style.width = `${percent}%`;
    progressEl.textContent = `${percent}%`;
}

function toggleButtons(worker, working) {
    const buttons = {
        math: ['primeBtn', 'fibBtn'],
        image: ['grayscaleBtn', 'blurBtn', 'invertBtn'],
        data: ['sortBtn', 'filterBtn', 'analyzeBtn']
    };

    buttons[worker].forEach(id => {
        document.getElementById(id).disabled = working;
    });

    document.getElementById(`cancel${worker.charAt(0).toUpperCase() + worker.slice(1)}Btn`).disabled = !working;
}

function updateStats(worker) {
    const { completed, totalTime } = stats[worker];
    const avgTime = completed > 0 ? (totalTime / completed / 1000).toFixed(2) : 0;

    document.getElementById(`${worker}Completed`).textContent = completed;
    document.getElementById(`${worker}AvgTime`).textContent = `${avgTime}s`;
}

// Initialize on page load
window.addEventListener('load', () => {
    initWorkers();
    log('APP', 'Application started - All workers ready');
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (mathWorker) mathWorker.terminate();
    if (imageWorker) imageWorker.terminate();
    if (dataWorker) dataWorker.terminate();
});
