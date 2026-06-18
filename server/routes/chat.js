const express = require('express');
const requireAuth = require('../middleware/auth');
const { chatWithOpenRouter } = require('../services/chatService');

const router = express.Router();

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const output = await chatWithOpenRouter({
      messages: req.body?.messages,
      user: req.user,
      profile: req.body?.profile,
      subjects: req.body?.subjects,
      tasks: req.body?.tasks,
      prediction: req.body?.prediction
    });

    res.json({ ok: true, ...output });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
