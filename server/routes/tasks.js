const express = require('express');
const Task = require('../models/Task');
const requireAuth = require('../middleware/auth');
const mongoose = require('mongoose');

const router = express.Router();

function toClient(task) {
  return {
    id: task._id,
    title: task.title,
    subject: task.subject,
    due: task.due,
    priority: task.priority,
    done: task.done
  };
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.userId }).sort({ done: 1, createdAt: -1 });
    res.json({ ok: true, tasks: tasks.map(toClient) });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const task = await Task.create({
      user: req.userId,
      title: req.body.title,
      subject: req.body.subject || 'General',
      due: req.body.due || '',
      priority: req.body.priority || 'Medium',
      done: Boolean(req.body.done)
    });
    res.status(201).json({ ok: true, task: toClient(task) });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
  return res.status(400).json({
    ok: false,
    message: 'Invalid task ID. Refresh the page and try again.'
  });
}
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ ok: false, message: 'Task not found.' });
    res.json({ ok: true, task: toClient(task) });
  } catch (error) {
    next(error);
  }
});

router.delete('/completed/all', requireAuth, async (req, res, next) => {
  try {
    const result = await Task.deleteMany({ user: req.userId, done: true });
    res.json({ ok: true, deletedCount: result.deletedCount });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
  return res.status(400).json({
    ok: false,
    message: 'Invalid task ID. Refresh the page and try again.'
  });
}
  try {
    const deleted = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!deleted) return res.status(404).json({ ok: false, message: 'Task not found.' });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
