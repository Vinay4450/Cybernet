const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['attacker', 'victim'],
    required: true
  },
  xp: {
    type: Number,
    default: 0
  },
  badges: [{
    type: String,
    enum: ['first_attack', 'first_defense', 'master_hacker', 'security_expert']
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema); 