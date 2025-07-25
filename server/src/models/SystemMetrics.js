const mongoose = require('mongoose');

const systemMetricsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  metrics: {
    cpu: {
      usage: Number,
      processes: Number,
      temperature: Number
    },
    memory: {
      total: Number,
      used: Number,
      free: Number,
      cached: Number
    },
    network: {
      bytesIn: Number,
      bytesOut: Number,
      packetsIn: Number,
      packetsOut: Number,
      connections: Number
    },
    disk: {
      read: Number,
      write: Number,
      usage: Number
    }
  },
  alerts: [{
    type: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    message: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }]
});

module.exports = mongoose.model('SystemMetrics', systemMetricsSchema); 