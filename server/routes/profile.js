const express = require('express');
const User = require('../models/User');
const requireAuth = require('../middleware/auth');

const router = express.Router();

const allowedProfileFields = [
  'Hours_Studied',
  'Attendance',
  'Sleep_Hours',
  'Previous_Scores',
  'Target_Score',
  'Focus_Score',
  'Assignment_Completion',
  'Motivation_Level',
  'Internet_Access'
];

function sanitizeProfile(input = {}) {
  const profile = {};
  for (const key of allowedProfileFields) {
    if (input[key] !== undefined) profile[key] = input[key];
  }
  return profile;
}

router.get('/', requireAuth, async (req, res) => {
  res.json({ ok: true, profile: req.user.profile, settings: req.user.settings });
});

router.put('/', requireAuth, async (req, res, next) => {
  try {
    const profile = sanitizeProfile(req.body?.profile || req.body || {});
    const settings = req.body?.settings || undefined;

    const update = {};
    for (const [key, value] of Object.entries(profile)) update[`profile.${key}`] = value;
    if (settings && typeof settings === 'object') {
      if (settings.targetScore !== undefined) update['settings.targetScore'] = settings.targetScore;
      if (settings.preferredStudyTime !== undefined) update['settings.preferredStudyTime'] = settings.preferredStudyTime;
      if (settings.notifications !== undefined) update['settings.notifications'] = Boolean(settings.notifications);
    }

    const user = await User.findByIdAndUpdate(req.userId, { $set: update }, { new: true, runValidators: true }).select('-passwordHash');
    res.json({ ok: true, profile: user.profile, settings: user.settings });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
