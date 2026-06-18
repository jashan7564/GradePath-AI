const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  Hours_Studied: { type: Number, default: 22, min: 0, max: 84 },
  Attendance: { type: Number, default: 86, min: 0, max: 100 },
  Sleep_Hours: { type: Number, default: 7, min: 3, max: 10 },
  Previous_Scores: { type: Number, default: 68, min: 0, max: 100 },
  Target_Score: { type: Number, default: 85, min: 0, max: 100 },
  Focus_Score: { type: Number, default: 72, min: 0, max: 100 },
  Assignment_Completion: { type: Number, default: 76, min: 0, max: 100 },
  Motivation_Level: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  Internet_Access: { type: String, enum: ['Yes', 'No'], default: 'Yes' }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true },
  profile: { type: profileSchema, default: () => ({}) },
  settings: {
    targetScore: { type: Number, default: 85 },
    preferredStudyTime: { type: String, default: 'Evening' },
    notifications: { type: Boolean, default: true }
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
