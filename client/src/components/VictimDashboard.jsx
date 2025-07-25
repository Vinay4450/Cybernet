import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import React from 'react';
import { Link } from 'react-router-dom';
import ReverseShellDefenseGame from './ReverseShellDefenseGame';

const API_URL = 'http://localhost:5000/api';

// Constants for defense modes
const DEFENSE_MODES = {
  NORMAL: 'normal',
  ENHANCED: 'enhanced',
  LOCKDOWN: 'lockdown'
};

// Constants for metric thresholds
const METRIC_THRESHOLDS = {
  cpu: { warning: 70, critical: 90 },
  memory: { warning: 80, critical: 95 },
  network: { warning: 1000000, critical: 5000000 }, // bytes
  disk: { warning: 80, critical: 90 }
};

export default function VictimDashboard({ user }) {
  const [logs, setLogs] = useState([]);
  const [metrics, setMetrics] = useState({
    cpu: { usage: 0, processes: 0, temperature: 0 },
    memory: { total: 0, used: 0, free: 0, cached: 0 },
    network: { bytesIn: 0, bytesOut: 0, packetsIn: 0, packetsOut: 0, connections: 0 },
    disk: { read: 0, write: 0, usage: 0 }
  });
  const [alerts, setAlerts] = useState([]);
  const [metricsHistory, setMetricsHistory] = useState([]);
  const [defenseMode, setDefenseMode] = useState(DEFENSE_MODES.NORMAL);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);
  const activeAttacksRef = useRef(new Map());
  const [showReverseShellDefense, setShowReverseShellDefense] = useState(false);
  const [activeReverseShellAttack, setActiveReverseShellAttack] = useState(null);

  useEffect(() => {
    initializeSocket();
    fetchInitialData();

    // Set up polling intervals
    const intervals = setupPollingIntervals();

    // Cleanup function
    return () => cleanupResources(intervals);
  }, [user._id, defenseMode]);

  const initializeSocket = () => {
    socketRef.current = io('http://localhost:5000', {
      transports: ['websocket'],
      upgrade: false,
      reconnection: true,
      reconnectionAttempts: 5
    });

    // Socket event handlers
    socketRef.current.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
      setError(null);
      socketRef.current.emit('join', user._id);
    });

    socketRef.current.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
      setError('Connection lost. Attempting to reconnect...');
    });

    socketRef.current.on('attackStart', handleAttackStart);
    socketRef.current.on('attackOutput', handleAttackOutput);
    socketRef.current.on('attackEnd', handleAttackEnd);
    socketRef.current.on('incomingAttack', handleIncomingAttack);
  };

  const handleAttackStart = (data) => {
    console.log('Attack started:', data);
    activeAttacksRef.current.set(data.attackId, {
      _id: data.attackId,
      type: data.attackType,
      timestamp: new Date(data.timestamp),
      status: 'running',
      success: false
    });
    
    updateLogs(data.attackId, {
      _id: data.attackId,
      type: data.attackType,
      timestamp: new Date(data.timestamp),
      status: 'running',
      success: false
    });

    if (data.attackType === 'reverse_shell' && data.status === 'running') {
      console.log("Reverse shell attack started")
      setActiveReverseShellAttack(data);
      setShowReverseShellDefense(true);
    }
  };

  const handleAttackOutput = (data) => {
    if (activeAttacksRef.current.has(data.attackId)) {
      const attack = activeAttacksRef.current.get(data.attackId);
      attack.output = (attack.output || '') + data.output;
      activeAttacksRef.current.set(data.attackId, attack);
      updateLogs(data.attackId, attack);
    }
    fetchMetrics();
  };

  const handleAttackEnd = (data) => {
    updateLogs(data.attackId, {
      status: data.status,
      success: data.success,
      timestamp: new Date(data.timestamp)
    });
    
    activeAttacksRef.current.delete(data.attackId);
    fetchMetrics();
  };

  const handleIncomingAttack = (attackLog) => {
    updateLogs(attackLog._id, {
      ...attackLog,
      timestamp: new Date(attackLog.timestamp)
    });

    if (defenseMode !== DEFENSE_MODES.NORMAL) {
      handleDefense(attackLog);
    }

    if (attackLog.type === 'reverse_shell' && attackLog.status === 'running') {
      setActiveReverseShellAttack(attackLog);
      setShowReverseShellDefense(true);
    }
  };

  const updateLogs = (id, data) => {
    setLogs(prevLogs => {
      const existingIndex = prevLogs.findIndex(log => log._id === id);
      if (existingIndex >= 0) {
        const updatedLogs = [...prevLogs];
        updatedLogs[existingIndex] = {
          ...updatedLogs[existingIndex],
          ...data
        };
        return updatedLogs;
      }
      return [{ _id: id, ...data }, ...prevLogs];
    });
  };

  const fetchInitialData = async () => {
    try {
      await Promise.all([
        fetchLogs(),
        fetchMetrics(),
        fetchMetricsHistory(),
        fetchAlerts()
      ]);
    } catch (error) {
      console.error('Error fetching initial data:', error);
      setError('Failed to load initial data. Please refresh the page.');
    }
  };

  const setupPollingIntervals = () => {
    const metricsInterval = setInterval(fetchMetrics, 5000);
    const historyInterval = setInterval(fetchMetricsHistory, 30000);
    const alertsInterval = setInterval(fetchAlerts, 10000);
    return { metricsInterval, historyInterval, alertsInterval };
  };

  const cleanupResources = (intervals) => {
    if (socketRef.current) {
      socketRef.current.off('connect');
      socketRef.current.off('disconnect');
      socketRef.current.off('attackStart');
      socketRef.current.off('attackOutput');
      socketRef.current.off('attackEnd');
      socketRef.current.off('incomingAttack');
      socketRef.current.disconnect();
    }
    Object.values(intervals).forEach(clearInterval);
  };

  const fetchMetrics = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/system/metrics/${user._id}`);
      setMetrics(data.metrics);
      if (data.alerts?.length > 0) {
        setAlerts(prev => [...data.alerts, ...prev]);
      }
    } catch (error) {
      console.error('Error fetching metrics:', error);
    }
  };

  const fetchMetricsHistory = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/system/metrics/${user._id}/history`);
      setMetricsHistory(data);
    } catch (error) {
      console.error('Error fetching metrics history:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/system/alerts/${user._id}`);
      setAlerts(data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const fetchLogs = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/attacks/logs/${user._id}`);
      setLogs(data);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const handleDefense = async (attackLog) => {
    try {
      let defenseAction = {
        type: null,
        threshold: null,
        duration: null
      };

      switch (attackLog.type) {
        case 'sqlmap':
          defenseAction.type = 'WAF_RULE';
          defenseAction.rule = 'BLOCK_SQL_INJECTION';
          break;
        case 'hydra':
          defenseAction.type = 'RATE_LIMIT';
          defenseAction.threshold = 10;
          break;
        case 'reverse_shell':
          defenseAction.type = 'KILL_PROCESS';
          break;
        default:
          if (defenseMode === DEFENSE_MODES.LOCKDOWN) {
            defenseAction.type = 'LOCKDOWN';
            defenseAction.duration = 300;
          }
      }

      if (defenseAction.type) {
        await axios.post(`${API_URL}/attacks/defend`, defenseAction);
        setAlerts(prev => [{
          type: 'defense',
          message: `Defense action ${defenseAction.type} deployed against ${attackLog.type} attack`,
          timestamp: new Date()
        }, ...prev]);
      }
    } catch (error) {
      console.error('Error implementing defense:', error);
      setError(`Failed to implement defense: ${error.message}`);
    }
  };

  const restartContainer = async () => {
    try {
      await axios.post(`${API_URL}/attacks/restart`, {
        container: 'victim'
      });
      setAlerts(prev => [{
        type: 'system',
        message: 'Container restart initiated',
        timestamp: new Date()
      }, ...prev]);
    } catch (error) {
      console.error('Error restarting container:', error);
      setError('Failed to restart container');
    }
  };

  const handleReverseShellDefend = async (action, attack) => {
    try {
      let defenseType = '';
      switch (action) {
        case 'kill_process':
          defenseType = 'KILL_PROCESS';
          break;
        case 'block_ip':
          defenseType = 'BLOCK_IP';
          break;
        case 'restart_container':
          defenseType = 'RESTART_CONTAINER';
          break;
        default:
          return { success: false, message: 'Invalid defense action' };
      }

      const response = await axios.post(`${API_URL}/attacks/defend`, {
        type: defenseType,
        attackId: attack._id
      });

      return response.data;
    } catch (error) {
      console.error('Error defending against reverse shell:', error);
      return { success: false, message: 'Defense action failed' };
    }
  };

  const handleReverseShellDefenseComplete = (attack) => {
    setShowReverseShellDefense(false);
    setActiveReverseShellAttack(null);
    setAlerts(prev => [{
      type: 'defense',
      message: 'Reverse shell defense completed successfully',
      timestamp: new Date()
    }, ...prev]);
    updateLogs(attack._id, {
      type: data.attackType,
      status: 'defended',
      success: true,
      timestamp: new Date()
    });
  };

  const getMetricColor = (value, thresholds) => {
    if (value >= thresholds.critical) return 'text-red-500';
    if (value >= thresholds.warning) return 'text-yellow-500';
    return 'text-green-500';
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const renderSystemMetrics = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {/* CPU Metrics */}
      <div className="bg-hacker-light rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-2">CPU</h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Usage</span>
            <span className={getMetricColor(metrics.cpu.usage, METRIC_THRESHOLDS.cpu)}>
              {metrics.cpu.usage.toFixed(1)}%
            </span>
          </div>
          <div className="flex justify-between">
            <span>Processes</span>
            <span>{metrics.cpu.processes}</span>
          </div>
          <div className="flex justify-between">
            <span>Temperature</span>
            <span>{metrics.cpu.temperature}°C</span>
          </div>
        </div>
      </div>

      {/* Memory Metrics */}
      <div className="bg-hacker-light rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-2">Memory</h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Used</span>
            <span className={getMetricColor((metrics.memory.used / metrics.memory.total) * 100, METRIC_THRESHOLDS.memory)}>
              {formatBytes(metrics.memory.used)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Free</span>
            <span>{formatBytes(metrics.memory.free)}</span>
          </div>
          <div className="flex justify-between">
            <span>Total</span>
            <span>{formatBytes(metrics.memory.total)}</span>
          </div>
        </div>
      </div>

      {/* Network Metrics */}
      <div className="bg-hacker-light rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-2">Network</h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>In</span>
            <span className={getMetricColor(metrics.network.bytesIn, METRIC_THRESHOLDS.network)}>
              {formatBytes(metrics.network.bytesIn)}/s
            </span>
          </div>
          <div className="flex justify-between">
            <span>Out</span>
            <span className={getMetricColor(metrics.network.bytesOut, METRIC_THRESHOLDS.network)}>
              {formatBytes(metrics.network.bytesOut)}/s
            </span>
          </div>
          <div className="flex justify-between">
            <span>Connections</span>
            <span>{metrics.network.connections}</span>
          </div>
        </div>
      </div>

      {/* Disk Metrics */}
      <div className="bg-hacker-light rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-2">Disk</h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Usage</span>
            <span className={getMetricColor(metrics.disk.usage, METRIC_THRESHOLDS.disk)}>
              {metrics.disk.usage.toFixed(1)}%
            </span>
          </div>
          <div className="flex justify-between">
            <span>Read</span>
            <span>{formatBytes(metrics.disk.read)}/s</span>
          </div>
          <div className="flex justify-between">
            <span>Write</span>
            <span>{formatBytes(metrics.disk.write)}/s</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAlerts = () => (
    <div className="bg-hacker-light rounded-lg p-4 mb-8">
      <h3 className="text-lg font-semibold mb-4">System Alerts</h3>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {alerts.map((alert, index) => (
          <div
            key={index}
            className={`p-2 rounded ${
              alert.type === 'error' ? 'bg-red-900/50' :
              alert.type === 'warning' ? 'bg-yellow-900/50' :
              'bg-blue-900/50'
            }`}
          >
            <div className="flex justify-between">
              <span>{alert.message}</span>
              <span className="text-sm opacity-75">
                {new Date(alert.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAttackLogs = () => (
    <div className="bg-hacker-light rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Attack History</h3>
        <div className="flex space-x-2">
          <select
            value={defenseMode}
            onChange={(e) => setDefenseMode(e.target.value)}
            className="bg-hacker-dark text-white border border-hacker-green rounded px-2 py-1"
          >
            <option value={DEFENSE_MODES.NORMAL}>Normal Mode</option>
            <option value={DEFENSE_MODES.ENHANCED}>Enhanced Defense</option>
            <option value={DEFENSE_MODES.LOCKDOWN}>Lockdown Mode</option>
          </select>
          <button
            onClick={restartContainer}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded"
          >
            Restart
          </button>
        </div>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {logs.map((log) => (
          <div
            key={log._id}
            className={`p-3 rounded ${
              log.status === 'running' ? 'bg-yellow-900/50 border-l-4 border-yellow-500' :
              log.success ? 'bg-green-900/50' : 'bg-red-900/50'
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="font-semibold">{log.type}</span>
                <span className="text-sm opacity-75 ml-2">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
              <span className={`text-sm ${
                log.status === 'running' ? 'text-yellow-500' :
                log.success ? 'text-green-500' : 'text-red-500'
              }`}>
                {log.status}
              </span>
            </div>
            {log.output && (
              <pre className="mt-2 text-sm bg-black/50 p-2 rounded overflow-x-auto">
                {log.output}
              </pre>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-hacker-dark text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-hacker-green">Victim Dashboard</h1>
          <div className="flex items-center space-x-4">
            <Link 
              to="/analytics" 
              className="bg-hacker-green text-black px-4 py-2 rounded font-bold hover:bg-opacity-90"
            >
              View Analytics
            </Link>
            <span className={`inline-block w-3 h-3 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            }`}></span>
            <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>

        {/* Terminal iframe */}
        <div className="bg-black rounded-lg p-2 mb-8 h-96">
          <iframe
            src="http://localhost:7691"
            className="w-full h-full"
            title="Victim Terminal"
          />
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-100 p-4 rounded-lg mb-8">
            {error}
          </div>
        )}

        {renderSystemMetrics()}
        {renderAlerts()}
        {renderAttackLogs()}

        {showReverseShellDefense && activeReverseShellAttack && (
          <ReverseShellDefenseGame
            attack={activeReverseShellAttack}
            onDefend={handleReverseShellDefend}
            onComplete={handleReverseShellDefenseComplete}
          />
        )}
      </div>
    </div>
  );
} 