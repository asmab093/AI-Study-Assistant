const express = require('express');
const router = express.Router();
const StudySession = require('../models/StudySession');
const protect = require('../middleware/authMiddleware');

// Get study sessions for the logged-in user only
router.get('/', protect, async (req, res) => {
  try {
    const sessions = await StudySession.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(sessions);
  } catch (error) {
    console.error('Fetch Sessions Error:', error);
    res.status(500).json({ error: 'Failed to fetch study sessions' });
  }
});

// Save a completed study session for the logged-in user
router.post('/', protect, async (req, res) => {
  try {
    const { subjectName, topicName, durationMinutes, date, completed } = req.body;
    if (!subjectName || !durationMinutes) {
      return res.status(400).json({ error: 'Subject and duration are required' });
    }

    const newSession = new StudySession({
      userId: req.userId,
      subjectName,
      topicName: topicName || 'General Study',
      durationMinutes: Number(durationMinutes),
      date: date || new Date().toISOString(),
      completed: completed ?? true,
    });

    await newSession.save();
    res.status(201).json(newSession);
  } catch (error) {
    console.error('Save Session Error:', error);
    res.status(500).json({ error: 'Failed to save study session' });
  }
});

module.exports = router;