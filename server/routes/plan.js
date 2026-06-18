const express = require('express');
const requireAuth = require('../middleware/auth');
const Subject = require('../models/Subject');
const PlanHistory = require('../models/PlanHistory');
const { predictWithPython } = require('../services/mlService');
const { scoreBand, buildInsights, generatePlan, num, normalizeProfile } = require('../services/planService');

const router = express.Router();

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const input = req.body || {};
    const dbSubjects = await Subject.find({ user: req.userId }).sort({ createdAt: 1 });
    const subjects = Array.isArray(input.subjects) && input.subjects.length
      ? input.subjects
      : dbSubjects.map((subject) => ({
          id: subject._id,
          name: subject.name,
          weakness: subject.weakness,
          examDate: subject.examDate,
          color: subject.color
        }));

    const savedProfile = typeof req.user.profile?.toObject === 'function' ? req.user.profile.toObject() : req.user.profile;
    const profile = normalizeProfile({ ...savedProfile, ...input, subjects });
    const modelResult = await predictWithPython(profile);
    const predictedScore = modelResult.score;
    const plan = generatePlan({ ...profile, subjects });
    const response = {
      predicted_score: predictedScore,
      band: scoreBand(predictedScore),
      target_gap: Math.max(0, num(profile.Target_Score, 85) - predictedScore).toFixed(1),
      prediction_source: modelResult.source,
      python_model_ok: modelResult.ok,
      model_error: modelResult.ok ? null : modelResult.error,
      insights: buildInsights(profile, predictedScore, modelResult.source),
      plan
    };

    await PlanHistory.create({
      user: req.userId,
      score: response.predicted_score,
      source: response.prediction_source,
      gap: response.target_gap,
      band: response.band,
      plan: response.plan,
      insights: response.insights
    });

    res.json(response);
  } catch (error) {
    next(error);
  }
});

router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const history = await PlanHistory.find({ user: req.userId }).sort({ createdAt: -1 }).limit(12);
    res.json({
      ok: true,
      history: history.map((item) => ({
        id: item._id,
        createdAt: item.createdAt,
        score: item.score,
        source: item.source,
        gap: item.gap,
        band: item.band
      }))
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
