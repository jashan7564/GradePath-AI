const mongoose = require('mongoose');

const planHistorySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  score: Number,
  source: String,
  gap: String,
  band: String,
  plan: Array,
  insights: [String]
}, { timestamps: true });

module.exports = mongoose.model('PlanHistory', planHistorySchema);
