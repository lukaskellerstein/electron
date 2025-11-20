// Math Worker - Handles CPU-intensive mathematical calculations

self.onmessage = function(event) {
    const { type, count, n, max } = event.data;

    console.log(`[Math Worker] Received task: ${type}`);

    switch (type) {
        case 'PRIME':
            calculatePrimes(count);
            break;

        case 'PRIME_SLOW':
            calculatePrimesSlow(count);
            break;

        case 'FIBONACCI':
            calculateFibonacci(n);
            break;

        case 'FIBONACCI_RANGE':
            calculateFibonacciRange(max);
            break;

        case 'TERMINATE':
            self.close();
            break;

        default:
            console.error(`[Math Worker] Unknown task type: ${type}`);
    }
};

function calculatePrimes(count) {
    const primes = [];
    let num = 2;
    let lastProgress = 0;

    while (primes.length < count) {
        let isPrime = true;

        // Check if number is prime
        for (let i = 2; i <= Math.sqrt(num); i++) {
            if (num % i === 0) {
                isPrime = false;
                break;
            }
        }

        if (isPrime) {
            primes.push(num);

            // Report progress every 5%
            const progress = Math.floor((primes.length / count) * 100);
            if (progress > lastProgress && progress % 5 === 0) {
                self.postMessage({
                    type: 'PROGRESS',
                    progress: progress
                });
                lastProgress = progress;
            }
        }

        num++;
    }

    // Send result back to main thread
    self.postMessage({
        type: 'RESULT',
        result: {
            type: 'PRIME',
            count: primes.length,
            lastPrime: primes[primes.length - 1],
            primes: primes.slice(-10) // Return last 10 primes as sample
        }
    });

    console.log(`[Math Worker] Found ${count} primes`);
}

function calculatePrimesSlow(count) {
    const primes = [];
    let num = 2;
    let lastProgress = 0;

    while (primes.length < count) {
        let isPrime = true;

        // Intentionally inefficient: check ALL numbers, not just up to sqrt
        // This matches the main thread blocking version for fair comparison
        for (let i = 2; i < num; i++) {
            if (num % i === 0) {
                isPrime = false;
                break;
            }
        }

        if (isPrime) {
            primes.push(num);

            // Report progress every 5%
            const progress = Math.floor((primes.length / count) * 100);
            if (progress > lastProgress && progress % 5 === 0) {
                self.postMessage({
                    type: 'PROGRESS',
                    progress: progress
                });
                lastProgress = progress;
            }
        }

        num++;
    }

    // Send result back to main thread
    self.postMessage({
        type: 'RESULT',
        result: {
            type: 'PRIME',
            count: primes.length,
            lastPrime: primes[primes.length - 1],
            primes: primes.slice(-10) // Return last 10 primes as sample
        }
    });

    console.log(`[Math Worker] Found ${count} primes (slow method)`);
}

function calculateFibonacci(n) {
    function fib(num) {
        if (num <= 1) return num;
        return fib(num - 1) + fib(num - 2);
    }

    // Report progress for long calculations
    for (let i = 0; i <= n; i++) {
        const progress = Math.floor((i / n) * 100);
        if (progress % 10 === 0) {
            self.postMessage({
                type: 'PROGRESS',
                progress: progress
            });
        }
    }

    const result = fib(n);

    self.postMessage({
        type: 'RESULT',
        result: {
            type: 'FIBONACCI',
            n: n,
            value: result
        }
    });

    console.log(`[Math Worker] Fibonacci(${n}) = ${result}`);
}

function calculateFibonacciRange(max) {
    console.log(`[Math Worker] Starting Fibonacci calculation up to ${max}`);

    function fib(num) {
        if (num <= 1) return num;
        return fib(num - 1) + fib(num - 2);
    }

    let result = 0;
    let lastProgress = 0;

    for (let i = 0; i <= max; i++) {
        result = fib(i);

        // Log every 5th calculation
        if (i % 5 === 0) {
            console.log(`[Math Worker] Fibonacci(${i}) = ${result}`);
        }

        // Report progress
        const progress = Math.floor((i / max) * 100);
        if (progress > lastProgress && progress % 10 === 0) {
            self.postMessage({
                type: 'PROGRESS',
                progress: progress
            });
            lastProgress = progress;
        }
    }

    console.log(`[Math Worker] Calculation complete, sending result: ${result}`);

    self.postMessage({
        type: 'RESULT',
        result: result
    });

    console.log(`[Math Worker] Calculated Fibonacci range up to ${max}, final result: ${result}`);
}

console.log('[Math Worker] Initialized and ready');
