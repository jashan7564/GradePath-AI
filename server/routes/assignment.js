const express = require('express');
const requireAuth = require('../middleware/auth');
const { generateAssignment } = require('../services/assignmentService');

const router = express.Router();

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const topic = String(req.body?.topic || '').trim();
    if (!topic) return res.status(400).json({ ok: false, message: 'Topic is required.' });

    const output = await generateAssignment(req.body || {});
    res.json(output);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
