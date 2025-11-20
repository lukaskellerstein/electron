import React, { useState } from 'react';
import { useWebWorker } from './hooks/useWebWorker';
import './App.css';

const App = () => {
  const [tasks, setTasks] = useState([]);
  const [taskCounter, setTaskCounter] = useState(0);

  const addTask = (type, description, data) => {
    const taskId = Date.now() + taskCounter;
    setTaskCounter(prev => prev + 1);

    const newTask = {
      id: taskId,
      type,
      description,
      data,
      startTime: Date.now()
    };

    setTasks(prev => [...prev, newTask]);
  };

  const removeTask = (id) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  const clearCompleted = () => {
    setTasks(prev => prev.filter(task => task.status !== 'completed'));
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>⚛️ React + Web Workers Dashboard</h1>
        <p className="subtitle">Parallel processing with React hooks</p>
        <div className="stats">
          <div className="stat">
            <span className="stat-label">Active:</span>
            <span className="stat-value">{tasks.filter(t => t.status === 'running').length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Completed:</span>
            <span className="stat-value">{tasks.filter(t => t.status === 'completed').length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Total:</span>
            <span className="stat-value">{tasks.length}</span>
          </div>
        </div>
      </header>

      <div className="content">
        <TaskPanel onAddTask={addTask} />
        <TaskList tasks={tasks} onRemove={removeTask} onClear={clearCompleted} />
      </div>
    </div>
  );
};

const TaskPanel = ({ onAddTask }) => {
  const [primeCount, setPrimeCount] = useState(1000);
  const [fibN, setFibN] = useState(40);
  const [sortSize, setSortSize] = useState(100000);

  return (
    <div className="panel task-panel">
      <h2>🎮 Task Control</h2>

      <div className="task-section">
        <h3>🔢 Prime Calculator</h3>
        <input
          type="number"
          value={primeCount}
          onChange={e => setPrimeCount(parseInt(e.target.value) || 0)}
          placeholder="Count"
        />
        <button onClick={() => onAddTask('PRIME', `Find ${primeCount} primes`, { count: primeCount })}>
          ▶️ Calculate
        </button>
      </div>

      <div className="task-section">
        <h3>🌀 Fibonacci</h3>
        <input
          type="number"
          value={fibN}
          onChange={e => setFibN(parseInt(e.target.value) || 0)}
          placeholder="N"
        />
        <button onClick={() => onAddTask('FIBONACCI', `Fibonacci(${fibN})`, { n: fibN })}>
          ▶️ Generate
        </button>
      </div>

      <div className="task-section">
        <h3>📊 Sort Array</h3>
        <input
          type="number"
          value={sortSize}
          onChange={e => setSortSize(parseInt(e.target.value) || 0)}
          placeholder="Size"
        />
        <button onClick={() => onAddTask('SORT', `Sort ${sortSize} numbers`, { size: sortSize })}>
          ▶️ Sort
        </button>
      </div>

      <div className="task-section">
        <h3>🔐 Hash Passwords</h3>
        <button onClick={() => {
          const passwords = Array.from({ length: 100 }, (_, i) => `password${i}`);
          onAddTask('HASH', 'Hash 100 passwords', { passwords });
        }}>
          ▶️ Hash 100
        </button>
      </div>
    </div>
  );
};

const TaskList = ({ tasks, onRemove, onClear }) => {
  return (
    <div className="panel task-list-panel">
      <div className="panel-header">
        <h2>👷 Active Tasks</h2>
        {tasks.some(t => t.status === 'completed') && (
          <button onClick={onClear} className="btn-clear">
            🗑️ Clear Completed
          </button>
        )}
      </div>

      <div className="task-list">
        {tasks.length === 0 ? (
          <div className="empty-state">
            No tasks running. Start a task to see it here!
          </div>
        ) : (
          tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onRemove={() => onRemove(task.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};

const TaskCard = ({ task, onRemove }) => {
  const { result, error, loading, progress } = useWebWorker('/worker.js');
  const [initiated, setInitiated] = React.useState(false);

  React.useEffect(() => {
    if (!initiated) {
      setInitiated(true);
      // Trigger worker
      const worker = new Worker('/worker.js');

      worker.postMessage({
        type: task.type,
        data: task.data
      });

      worker.onmessage = (e) => {
        const { type, data, progress: prog } = e.data;

        if (type === 'progress') {
          task.progress = prog;
          task.status = 'running';
        } else if (type === 'complete') {
          task.result = data;
          task.status = 'completed';
          task.endTime = Date.now();
          worker.terminate();
        } else if (type === 'error') {
          task.error = e.data.error;
          task.status = 'error';
          worker.terminate();
        }

        // Force re-render
        setInitiated(prev => !prev);
      };

      worker.onerror = (err) => {
        task.error = err.message;
        task.status = 'error';
        worker.terminate();
        setInitiated(prev => !prev);
      };

      task.worker = worker;
      task.status = 'running';
      task.progress = 0;
    }
  }, [initiated, task]);

  const duration = task.endTime ? task.endTime - task.startTime : Date.now() - task.startTime;

  return (
    <div className={`task-card ${task.status || 'pending'}`}>
      <div className="task-header">
        <span className="task-title">{task.description}</span>
        <span className={`task-status status-${task.status || 'pending'}`}>
          {task.status || 'pending'}
        </span>
      </div>

      <div className="progress-bar">
        <div
          className={`progress-fill ${task.status || 'pending'}`}
          style={{ width: `${task.progress || 0}%` }}
        />
      </div>

      <div className="task-info">
        <span>Progress: {Math.round(task.progress || 0)}%</span>
        <span>Time: {Math.round(duration)}ms</span>
      </div>

      {task.result && (
        <div className="task-result">
          <strong>Result:</strong>
          <pre>{JSON.stringify(task.result, null, 2)}</pre>
        </div>
      )}

      {task.error && (
        <div className="task-error">
          <strong>Error:</strong> {task.error}
        </div>
      )}

      <button onClick={onRemove} className="btn-remove">
        ✕ Remove
      </button>
    </div>
  );
};

export default App;
