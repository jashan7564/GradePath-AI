const path = require('path');
const { execFile } = require('child_process');
const { num, jsFallbackPrediction } = require('./planService');

const PYTHON_CMD = process.env.PYTHON_CMD || (process.platform === 'win32' ? 'py' : 'python3');

function predictWithPython(profile) {
  return new Promise((resolve) => {
    const scriptPath = path.join(__dirname, '..', '..', 'ai', 'predict.py');
    const sample = {
      Hours_Studied: num(profile.Hours_Studied, 18),
      Attendance: num(profile.Attendance, 75),
      Sleep_Hours: num(profile.Sleep_Hours, 7),
      Previous_Scores: num(profile.Previous_Scores, 60),
      Motivation_Level: profile.Motivation_Level || 'Medium',
      Internet_Access: profile.Internet_Access || 'Yes'
    };

    execFile(PYTHON_CMD, [scriptPath, JSON.stringify(sample)], { timeout: 12000 }, (error, stdout, stderr) => {
      if (error) {
        return resolve({
          ok: false,
          error: stderr || error.message,
          score: jsFallbackPrediction(profile),
          source: 'Backend prediction formula'
        });
      }

      const score = Number.parseFloat(String(stdout).trim());
      if (!Number.isFinite(score)) {
        return resolve({
          ok: false,
          error: `Invalid Python output: ${stdout}`,
          score: jsFallbackPrediction(profile),
          source: 'Backend prediction formula'
        });
      }

      resolve({ ok: true, score: Math.round(score * 10) / 10, source: 'Python ML model' });
    });
  });
}

module.exports = { predictWithPython, PYTHON_CMD };
