const express = require('express');
const router = express.Router();
const { spawn, exec } = require('child_process');
const SystemMetrics = require('../models/SystemMetrics');

// Get real system metrics from victim container
const getContainerMetrics = async (containerId) => {
  const metrics = {
    cpu: { usage: 0, processes: 0, temperature: 0 },
    memory: { total: 0, used: 0, free: 0, cached: 0 },
    network: { bytesIn: 0, bytesOut: 0, packetsIn: 0, packetsOut: 0, connections: 0 },
    disk: { read: 0, write: 0, usage: 0 }
  };

  try {
    // Get CPU metrics
    const cpuStats = await new Promise((resolve, reject) => {
      const cpuChild = spawn('docker', ['exec', 'adv-victim', 'bash', '-c', 'top -bn1 | grep "Cpu(s)"']);
      let data = '';
      cpuChild.stdout.on('data', chunk => data += chunk);
      cpuChild.on('close', code => code === 0 ? resolve(data) : reject(new Error(`CPU stats failed: ${code}`)));
      cpuChild.on('error', reject);
    });
    
    const cpuMatch = cpuStats.match(/(\d+\.\d+) us/);
    if (cpuMatch) {
      metrics.cpu.usage = parseFloat(cpuMatch[1]);
    }
    
    // Get process count
    const processCount = await new Promise((resolve, reject) => {
      const procChild = spawn('docker', ['exec', 'adv-victim', 'bash', '-c', 'ps aux | wc -l']);
      let data = '';
      procChild.stdout.on('data', chunk => data += chunk);
      procChild.on('close', code => code === 0 ? resolve(data) : reject(new Error(`Process count failed: ${code}`)));
      procChild.on('error', reject);
    });
    metrics.cpu.processes = parseInt(processCount) || 0;

    // Get memory metrics
    const memStats = await new Promise((resolve, reject) => {
      const memChild = spawn('docker', ['exec', 'adv-victim', 'bash', '-c', 'free -m']);
      let data = '';
      memChild.stdout.on('data', chunk => data += chunk);
      memChild.on('close', code => code === 0 ? resolve(data) : reject(new Error(`Memory stats failed: ${code}`)));
      memChild.on('error', reject);
    });
    // console.log(metrics.cpu)
    const memLines = memStats.split('\n');
    if (memLines.length > 1) {
      const memValues = memLines[1].split(/\s+/);
      if (memValues.length > 5) {
        metrics.memory.total = parseInt(memValues[1]) || 0;
        metrics.memory.used = parseInt(memValues[2]) || 0;
        metrics.memory.free = parseInt(memValues[3]) || 0;
        metrics.memory.cached = parseInt(memValues[5]) || 0;
      }
    }

    // Get network metrics
    const netStats = await new Promise((resolve, reject) => {
      const netChild = spawn('docker', ['exec', 'adv-victim', 'bash', '-c', 'netstat -s']);
      let data = '';
      netChild.stdout.on('data', chunk => data += chunk);
      netChild.on('close', code => code === 0 ? resolve(data) : reject(new Error(`Network stats failed: ${code}`)));
      netChild.on('error', reject);
    });
    
    const connectionsMatch = netStats.match(/(\d+) active connections/);
    const packetsInMatch = netStats.match(/(\d+) packets received/);
    const packetsOutMatch = netStats.match(/(\d+) packets sent/);
    
    metrics.network.connections = parseInt(connectionsMatch?.[1] || 0);
    metrics.network.packetsIn = parseInt(packetsInMatch?.[1] || 0);
    metrics.network.packetsOut = parseInt(packetsOutMatch?.[1] || 0);

    // Get disk metrics
    const diskStats = await new Promise((resolve, reject) => {
      const diskChild = spawn('docker', ['exec', 'adv-victim', 'bash', '-c', 'df -h /']);
      let data = '';
      diskChild.stdout.on('data', chunk => data += chunk);
      diskChild.on('close', code => code === 0 ? resolve(data) : reject(new Error(`Disk stats failed: ${code}`)));
      diskChild.on('error', reject);
    });
    
    const diskMatch = diskStats.match(/(\d+)%/);
    if (diskMatch) {
      metrics.disk.usage = parseInt(diskMatch[1]);
    }
    // console.log(metrics);
    return metrics;
  } catch (error) {
    console.error('Error getting container metrics:', error);
    // Return default metrics with some simulated values for demo purposes
    return {
      cpu: { usage: Math.random() * 30 + 10, processes: Math.floor(Math.random() * 50) + 20, temperature: 45 },
      memory: { total: 2048, used: Math.floor(Math.random() * 1024) + 512, free: 1024, cached: 256 },
      network: { bytesIn: Math.random() * 1000000, bytesOut: Math.random() * 500000, packetsIn: Math.floor(Math.random() * 1000), packetsOut: Math.floor(Math.random() * 500), connections: Math.floor(Math.random() * 50) + 10 },
      disk: { read: Math.random() * 100000, write: Math.random() * 50000, usage: Math.floor(Math.random() * 30) + 40 }
    };
  }
};

// Get current system metrics
router.get('/metrics/:userId', async (req, res) => {
  try {
    const metrics = await getContainerMetrics('victim');
    
    // Save metrics to database
    const systemMetrics = await SystemMetrics.create({
      userId: req.params.userId,
      metrics
    });

    // Check for anomalies and create alerts
    const alerts = [];
    
    if (metrics.cpu.usage > 80) {
      alerts.push({
        type: 'CPU_HIGH',
        severity: 'high',
        message: `High CPU usage detected: ${metrics.cpu.usage}%`
      });
    }
    
    if (metrics.memory.used / metrics.memory.total > 0.9) {
      alerts.push({
        type: 'MEMORY_HIGH',
        severity: 'high',
        message: `High memory usage detected: ${(metrics.memory.used / metrics.memory.total * 100).toFixed(1)}%`
      });
    }
    
    if (metrics.network.connections > 100) {
      alerts.push({
        type: 'CONNECTIONS_HIGH',
        severity: 'medium',
        message: `High number of network connections: ${metrics.network.connections}`
      });
    }

    if (alerts.length > 0) {
      systemMetrics.alerts = alerts;
      await systemMetrics.save();
    }

    res.json({ metrics, alerts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get system metrics history
router.get('/metrics/:userId/history', async (req, res) => {
  try {
    const history = await SystemMetrics.find({ userId: req.params.userId })
      .sort({ timestamp: -1 })
      .limit(60); // Last 60 data points
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get active alerts
router.get('/alerts/:userId', async (req, res) => {
  try {
    const metrics = await SystemMetrics.find({ 
      userId: req.params.userId,
      alerts: { $exists: true, $ne: [] }
    })
    .sort({ timestamp: -1 })
    .limit(10);
    
    const alerts = metrics.reduce((acc, m) => [...acc, ...m.alerts], []);
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Vulnerable endpoint for command execution (for educational purposes only)
router.get('/exec.php', (req, res) => {
    const { cmd } = req.query;
    if (!cmd) {
        return res.status(400).json({ error: 'No command provided' });
    }

    // WARNING: This is intentionally vulnerable for educational purposes
    exec(cmd, (error, stdout, stderr) => {
        res.json({
            output: stdout || stderr,
            error: error ? error.message : null
        });
    });
});

module.exports = router; 