const express = require('express');
const mongoose = require('mongoose');
const { PYTHON_CMD } = require('../services/mlService');

const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    ok: true,
    service: 'GradePath AI',
    time: new Date().toISOString(),
    pythonCommand: PYTHON_CMD,
    database: mongoose.connection.readyState === 1 ? 'connected' : 'not-connected',
    aiProvider: process.env.AI_PROVIDER || 'local'
  });
});

module.exports = router;
