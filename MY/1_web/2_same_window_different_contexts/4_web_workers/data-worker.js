// Data Worker - Handles large dataset operations

self.onmessage = function(event) {
    const { type, data, threshold } = event.data;

    console.log(`[Data Worker] Received task: ${type} with ${data?.length || 0} items`);

    switch (type) {
        case 'SORT':
            sortData(data);
            break;

        case 'FILTER':
            filterData(data, threshold);
            break;

        case 'ANALYZE':
            analyzeData(data);
            break;

        case 'TERMINATE':
            self.close();
            break;

        default:
            console.error(`[Data Worker] Unknown task type: ${type}`);
    }
};

function sortData(data) {
    const totalItems = data.length;
    let lastProgress = 0;

    // Use quicksort with progress reporting
    const sorted = [...data].sort((a, b) => {
        // Report progress periodically
        const progress = Math.floor((sorted.length / totalItems) * 100);
        if (progress > lastProgress && progress % 10 === 0) {
            self.postMessage({
                type: 'PROGRESS',
                progress: progress
            });
            lastProgress = progress;
        }
        return a - b;
    });

    self.postMessage({
        type: 'RESULT',
        result: {
            type: 'SORT',
            count: sorted.length,
            min: sorted[0],
            max: sorted[sorted.length - 1],
            sample: sorted.slice(0, 10) // First 10 items as sample
        }
    });

    console.log(`[Data Worker] Sorted ${sorted.length} items`);
}

function filterData(data, threshold) {
    const totalItems = data.length;
    const filtered = [];
    let lastProgress = 0;

    for (let i = 0; i < data.length; i++) {
        if (data[i] > threshold) {
            filtered.push(data[i]);
        }

        // Report progress every 10%
        if (i % Math.floor(totalItems / 10) === 0) {
            const progress = Math.floor((i / totalItems) * 100);
            if (progress > lastProgress) {
                self.postMessage({
                    type: 'PROGRESS',
                    progress: progress
                });
                lastProgress = progress;
            }
        }
    }

    const percentage = (filtered.length / totalItems) * 100;

    self.postMessage({
        type: 'RESULT',
        result: {
            type: 'FILTER',
            count: filtered.length,
            percentage: percentage,
            threshold: threshold,
            sample: filtered.slice(0, 10)
        }
    });

    console.log(`[Data Worker] Filtered to ${filtered.length} items (${percentage.toFixed(1)}%)`);
}

function analyzeData(data) {
    const totalItems = data.length;
    let lastProgress = 0;

    // Calculate mean
    self.postMessage({ type: 'PROGRESS', progress: 25 });
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
        sum += data[i];
    }
    const mean = sum / data.length;

    // Calculate median
    self.postMessage({ type: 'PROGRESS', progress: 50 });
    const sorted = [...data].sort((a, b) => a - b);
    const median = data.length % 2 === 0
        ? (sorted[data.length / 2 - 1] + sorted[data.length / 2]) / 2
        : sorted[Math.floor(data.length / 2)];

    // Calculate standard deviation
    self.postMessage({ type: 'PROGRESS', progress: 75 });
    let squaredDiffs = 0;
    for (let i = 0; i < data.length; i++) {
        const diff = data[i] - mean;
        squaredDiffs += diff * diff;
    }
    const variance = squaredDiffs / data.length;
    const stdDev = Math.sqrt(variance);

    // Calculate min/max
    self.postMessage({ type: 'PROGRESS', progress: 90 });
    const min = Math.min(...data);
    const max = Math.max(...data);

    self.postMessage({
        type: 'RESULT',
        result: {
            type: 'ANALYZE',
            count: data.length,
            mean: mean,
            median: median,
            stdDev: stdDev,
            min: min,
            max: max,
            range: max - min
        }
    });

    console.log(`[Data Worker] Analysis complete: mean=${mean.toFixed(2)}, median=${median}, stdDev=${stdDev.toFixed(2)}`);
}

console.log('[Data Worker] Initialized and ready');
