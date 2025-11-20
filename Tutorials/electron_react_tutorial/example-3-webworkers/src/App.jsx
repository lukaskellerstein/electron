import React, { useState, useEffect } from 'react';
import { useWorker } from './hooks/useWorker';
import './App.css';

function App() {
  const [fibNumber, setFibNumber] = useState(35);
  const [fibResult, setFibResult] = useState(null);
  const [primeMax, setPrimeMax] = useState(10000);
  const [primeCount, setPrimeCount] = useState(null);
  const [isComputing, setIsComputing] = useState(false);
  const [computeTime, setComputeTime] = useState(null);
  const [uiCounter, setUiCounter] = useState(0);

  // Initialize worker
  const worker = useWorker('/workers/compute.worker.js');

  // Register message handlers
  useEffect(() => {
    if (!worker.isReady) return;

    worker.onMessage('FIBONACCI_RESULT', (data) => {
      setFibResult(data.result);
      setIsComputing(false);
      setComputeTime(Date.now() - computeStartTime);
    });

    worker.onMessage('PRIMES_RESULT', (data) => {
      setPrimeCount(data.count);
      setIsComputing(false);
      setComputeTime(Date.now() - computeStartTime);
    });

    worker.onMessage('TASK_COMPLETED', (data) => {
      setIsComputing(false);
      alert(data.message);
    });
  }, [worker.isReady]);

  let computeStartTime = 0;

  const handleComputeFibonacci = () => {
    setIsComputing(true);
    setFibResult(null);
    setComputeTime(null);
    computeStartTime = Date.now();

    worker.postMessage({
      type: 'COMPUTE_FIBONACCI',
      data: { n: fibNumber },
    });
  };

  const handleComputePrimes = () => {
    setIsComputing(true);
    setPrimeCount(null);
    setComputeTime(null);
    computeStartTime = Date.now();

    worker.postMessage({
      type: 'COMPUTE_PRIME_NUMBERS',
      data: { max: primeMax },
    });
  };

  const handleLongTask = () => {
    setIsComputing(true);
    worker.postMessage({
      type: 'SIMULATE_LONG_TASK',
      data: { duration: 3000 },
    });
  };

  // UI counter to show non-blocking behavior
  useEffect(() => {
    const interval = setInterval(() => {
      setUiCounter((c) => c + 1);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  if (worker.error) {
    return <div className="error">Worker Error: {worker.error}</div>;
  }

  if (!worker.isReady) {
    return <div className="loading">Initializing worker...</div>;
  }

  return (
    <div className="App">
      <h1>Web Workers Example</h1>

      <div className="ui-status">
        <p>UI Counter (updates every 100ms): <strong>{uiCounter}</strong></p>
        <p>This counter proves the UI stays responsive during heavy computations!</p>
      </div>

      <div className="section">
        <h2>Fibonacci Calculator</h2>
        <div className="controls">
          <label>
            Calculate Fibonacci of:
            <input
              type="number"
              value={fibNumber}
              onChange={(e) => setFibNumber(Number(e.target.value))}
              min="1"
              max="45"
              disabled={isComputing}
            />
          </label>
          <button onClick={handleComputeFibonacci} disabled={isComputing}>
            {isComputing ? 'Computing...' : 'Calculate'}
          </button>
        </div>
        {fibResult !== null && (
          <div className="result">
            <p>Result: <strong>{fibResult}</strong></p>
            {computeTime && <p>Computed in: {computeTime}ms</p>}
          </div>
        )}
      </div>

      <div className="section">
        <h2>Prime Number Counter</h2>
        <div className="controls">
          <label>
            Find primes up to:
            <input
              type="number"
              value={primeMax}
              onChange={(e) => setPrimeMax(Number(e.target.value))}
              min="1"
              max="1000000"
              disabled={isComputing}
            />
          </label>
          <button onClick={handleComputePrimes} disabled={isComputing}>
            {isComputing ? 'Computing...' : 'Calculate'}
          </button>
        </div>
        {primeCount !== null && (
          <div className="result">
            <p>Found <strong>{primeCount}</strong> prime numbers</p>
            {computeTime && <p>Computed in: {computeTime}ms</p>}
          </div>
        )}
      </div>

      <div className="section">
        <h2>Long Running Task</h2>
        <button onClick={handleLongTask} disabled={isComputing}>
          {isComputing ? 'Running...' : 'Run 3 Second Task'}
        </button>
        <p className="note">
          Notice how the UI counter keeps updating even during this task!
        </p>
      </div>
    </div>
  );
}

export default App;
