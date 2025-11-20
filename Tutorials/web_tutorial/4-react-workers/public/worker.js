// Generic Web Worker for various tasks

self.onmessage = function(e) {
    const { type, data } = e.data;

    try {
        let result;

        switch(type) {
            case 'PRIME':
                result = calculatePrimes(data.count);
                break;
            case 'FIBONACCI':
                result = calculateFibonacci(data.n);
                break;
            case 'SORT':
                result = sortArray(data.size);
                break;
            case 'HASH':
                result = hashPasswords(data.passwords);
                break;
            default:
                throw new Error('Unknown task type: ' + type);
        }

        self.postMessage({
            type: 'complete',
            data: result
        });
    } catch(error) {
        self.postMessage({
            type: 'error',
            error: error.message
        });
    }
};

function calculatePrimes(count) {
    const primes = [];
    let num = 2;
    let found = 0;

    self.postMessage({ type: 'progress', progress: 0 });

    while(found < count) {
        if(isPrime(num)) {
            primes.push(num);
            found++;

            if(found % Math.max(1, Math.floor(count / 20)) === 0) {
                const progress = (found / count) * 100;
                self.postMessage({ type: 'progress', progress });
            }
        }
        num++;
    }

    return {
        count: primes.length,
        first10: primes.slice(0, 10),
        last10: primes.slice(-10),
        largest: primes[primes.length - 1]
    };
}

function isPrime(num) {
    if(num <= 1) return false;
    if(num <= 3) return true;
    if(num % 2 === 0 || num % 3 === 0) return false;

    for(let i = 5; i * i <= num; i += 6) {
        if(num % i === 0 || num % (i + 2) === 0) return false;
    }
    return true;
}

function calculateFibonacci(n) {
    const fib = [0, 1];

    self.postMessage({ type: 'progress', progress: 0 });

    for(let i = 2; i <= n; i++) {
        fib[i] = fib[i-1] + fib[i-2];

        if(i % Math.max(1, Math.floor(n / 20)) === 0) {
            const progress = (i / n) * 100;
            self.postMessage({ type: 'progress', progress });
        }
    }

    return {
        count: fib.length,
        value: fib[n],
        first10: fib.slice(0, 10),
        last10: fib.slice(-10)
    };
}

function sortArray(size) {
    self.postMessage({ type: 'progress', progress: 10 });

    const arr = Array.from({ length: size }, () =>
        Math.floor(Math.random() * 1000000)
    );

    self.postMessage({ type: 'progress', progress: 30 });

    const startTime = performance.now();
    const sorted = arr.sort((a, b) => a - b);
    const endTime = performance.now();

    self.postMessage({ type: 'progress', progress: 90 });

    return {
        size: sorted.length,
        min: sorted[0],
        max: sorted[sorted.length - 1],
        median: sorted[Math.floor(sorted.length / 2)],
        timeMs: Math.round(endTime - startTime)
    };
}

function hashPasswords(passwords) {
    const results = [];

    passwords.forEach((pwd, index) => {
        // Simulate expensive hashing (simple hash for demo)
        let hash = 0;
        for(let i = 0; i < pwd.length; i++) {
            const char = pwd.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }

        // Simulate work
        for(let i = 0; i < 10000; i++) {
            hash = ((hash << 5) - hash) + i;
        }

        results.push({
            password: pwd,
            hash: hash.toString(16)
        });

        const progress = ((index + 1) / passwords.length) * 100;
        self.postMessage({ type: 'progress', progress });
    });

    return {
        count: results.length,
        hashes: results
    };
}
