const mongoose = require('mongoose');

const stepSchema = new mongoose.Schema({
  order: Number,
  title: String,
  description: String,
  hint: String,
  expectedCommand: String,
  validation: {
    type: String,
    enum: ['exact', 'contains', 'regex', 'startsWith'],
    default: 'contains'
  },
  successMessage: String,
  failureMessage: String,
  completed: {
    type: Boolean,
    default: false
  }
});

const advancedAttackSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  attackType: {
    type: String,
    enum: ['reverse_shell', 'command_injection', 'privilege_escalation'],
    required: true
  },
  status: {
    type: String,
    enum: ['in_progress', 'completed', 'failed'],
    default: 'in_progress'
  },
  currentStep: {
    type: Number,
    default: 0
  },
  steps: [stepSchema],
  terminalOutput: [{
    step: Number,
    command: String,
    output: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  startTime: {
    type: Date,
    default: Date.now
  },
  completionTime: Date,
  score: {
    type: Number,
    default: 0
  },
  hints: {
    used: {
      type: Number,
      default: 0
    },
    available: {
      type: Number,
      default: 3
    }
  }
});

module.exports = mongoose.model('AdvancedAttack', advancedAttackSchema); 