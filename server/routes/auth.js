const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Subject = require('../models/Subject');
const Task = require('../models/Task');
const requireAuth = require('../middleware/auth');

const router = express.Router();

const starterSubjects = [
  { name: 'Mathematics', weakness: 82, examDate: '', color: 'violet' },
  { name: 'Science', weakness: 70, examDate: '', color: 'blue' },
  { name: 'English', weakness: 45, examDate: '', color: 'green' }
];

const starterTasks = [
  { title: 'Revise algebra formulas', subject: 'Mathematics', due: '', priority: 'High', done: false },
  { title: 'Read science notes', subject: 'Science', due: '', priority: 'Medium', done: false },
  { title: 'Practice grammar worksheet', subject: 'English', due: '', priority: 'Medium', done: false }
];

function createToken(user) {
  return jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    profile: user.profile,
    settings: user.settings,
    createdAt: user.createdAt
  };
}

function validateAuthInput({ name, email, password }, mode) {
  if (!email || !String(email).includes('@')) return 'Please enter a valid email address.';
  if (!password || String(password).length < 6) return 'Password must be at least 6 characters.';
  if (mode === 'signup' && (!name || String(name).trim().length < 2)) return 'Name must be at least 2 characters.';
  return null;
}

router.post('/signup', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    const validationError = validateAuthInput({ name, email, password }, 'signup');
    if (validationError) return res.status(400).json({ ok: false, message: validationError });

    const cleanEmail = String(email).trim().toLowerCase();
    const exists = await User.findOne({ email: cleanEmail });
    if (exists) return res.status(409).json({ ok: false, message: 'An account already exists with this email.' });

    const passwordHash = await bcrypt.hash(String(password), 12);
    const user = await User.create({ name: String(name).trim(), email: cleanEmail, passwordHash });

    await Subject.insertMany(starterSubjects.map((subject) => ({ ...subject, user: user._id })));
    await Task.insertMany(starterTasks.map((task) => ({ ...task, user: user._id })));

    res.status(201).json({ ok: true, token: createToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const validationError = validateAuthInput({ email, password }, 'login');
    if (validationError) return res.status(400).json({ ok: false, message: validationError });

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) return res.status(401).json({ ok: false, message: 'Invalid email or password.' });

    const passwordOk = await bcrypt.compare(String(password), user.passwordHash);
    if (!passwordOk) return res.status(401).json({ ok: false, message: 'Invalid email or password.' });

    res.json({ ok: true, token: createToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ ok: true, user: publicUser(req.user) });
});

module.exports = router;
