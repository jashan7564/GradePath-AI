const express = require('express');
const Subject = require('../models/Subject');
const requireAuth = require('../middleware/auth');

const router = express.Router();

function toClient(subject) {
  return {
    id: subject._id,
    name: subject.name,
    weakness: subject.weakness,
    examDate: subject.examDate,
    color: subject.color
  };
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const subjects = await Subject.find({ user: req.userId }).sort({ createdAt: 1 });
    res.json({ ok: true, subjects: subjects.map(toClient) });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const subject = await Subject.create({
      user: req.userId,
      name: req.body.name,
      weakness: req.body.weakness,
      examDate: req.body.examDate || '',
      color: req.body.color || 'purple'
    });
    res.status(201).json({ ok: true, subject: toClient(subject) });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const subject = await Subject.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!subject) return res.status(404).json({ ok: false, message: 'Subject not found.' });
    res.json({ ok: true, subject: toClient(subject) });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const deleted = await Subject.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!deleted) return res.status(404).json({ ok: false, message: 'Subject not found.' });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
