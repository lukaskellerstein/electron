// Web Worker for heavy computations
self.addEventListener('message', (event) => {
  const { type, data } = event.data;

  switch (type) {
    case 'COMPUTE_FIBONACCI':
      const result = fibonacci(data.n);
      self.postMessage({
        type: 'FIBONACCI_RESULT',
        result: result,
        n: data.n,
      });
      break;

    case 'COMPUTE_PRIME_NUMBERS':
      const primes = calculatePrimes(data.max);
      self.postMessage({
        type: 'PRIMES_RESULT',
        result: primes,
        count: primes.length,
      });
      break;

    case 'PROCESS_LARGE_ARRAY':
      const processed = processArray(data.array);
      self.postMessage({
        type: 'ARRAY_PROCESSED',
        result: processed,
      });
      break;

    case 'SIMULATE_LONG_TASK':
      simulateLongTask(data.duration);
      self.postMessage({
        type: 'TASK_COMPLETED',
        message: `Task completed after ${data.duration}ms`,
      });
      break;

    default:
      self.postMessage({
        type: 'ERROR',
        error: 'Unknown task type',
      });
  }
});

// Fibonacci calculation (recursive - intentionally slow)
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Calculate prime numbers up to max
function calculatePrimes(max) {
  const primes = [];
  for (let i = 2; i <= max; i++) {
    if (isPrime(i)) {
      primes.push(i);
    }
  }
  return primes;
}

function isPrime(num) {
  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }
  return num > 1;
}

// Process large array
function processArray(array) {
  return array.map((item) => {
    // Simulate heavy processing
    let result = item;
    for (let i = 0; i < 1000; i++) {
      result = Math.sqrt(result * result + 1);
    }
    return result;
  });
}

// Simulate long-running task
function simulateLongTask(duration) {
  const start = Date.now();
  while (Date.now() - start < duration) {
    // Busy wait
  }
}

// Keep worker alive
self.postMessage({ type: 'READY' });
