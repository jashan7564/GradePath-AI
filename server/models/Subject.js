const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  weakness: { type: Number, default: 60, min: 0, max: 100 },
  examDate: { type: String, default: '' },
  color: { type: String, default: 'purple' }
}, { timestamps: true });

module.exports = mongoose.model('Subject', subjectSchema);
