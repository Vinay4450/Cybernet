const mongoose = require('mongoose');

const attackLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  attackType: {
    type: String,
    enum: ['sqlmap', 'hydra', 'nmap', 'reverse_shell', 'command_injection'],
    required: true
  },
  targetUrl: {
    type: String,
    required: true
  },
  command: {
    type: String,
    required: true
  },
  output: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['running', 'completed', 'failed'],
    default: 'running'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AttackLog', attackLogSchema); 