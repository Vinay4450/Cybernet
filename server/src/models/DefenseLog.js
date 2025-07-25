const mongoose = require('mongoose');

const defenseLogSchema = new mongoose.Schema({
  type: { type: String, required: true },
  attackId: { type: mongoose.Schema.Types.ObjectId, ref: 'AttackLog', required: false },
  result: { type: String, enum: ['success', 'fail'], required: true },
  message: { type: String },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DefenseLog', defenseLogSchema); 