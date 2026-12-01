const express = require('express');
const router = express.Router();
const StudyPlan = require('../models/StudyPlan');

// Get all study plans
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    const query = userId ? { userId } : {};
    const plans = await StudyPlan.find(query).sort({ date: 1 });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch study plans' });
  }
});

// Add a new study plan task
router.post('/', async (req, res) => {
  try {
    const { userId, title, subjectName, date, time } = req.body;
    if (!title || !subjectName || !date) {
      return res.status(400).json({ error: 'Title, subject, and date are required' });
    }

    const newPlan = new StudyPlan({
      userId: userId || null,
      title,
      subjectName,
      date,
      time: time || '10:00 AM'
    });

    await newPlan.save();
    const plans = await StudyPlan.find(userId ? { userId } : {}).sort({ date: 1 });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create study plan' });
  }
});

// Toggle completion status
router.patch('/:id/toggle', async (req, res) => {
  try {
    const plan = await StudyPlan.findById(req.params.id);
    if (!plan) return res.status(404).json({ error: 'Study plan not found' });

    plan.completed = !plan.completed;
    await plan.save();
    res.json(plan);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update study plan' });
  }
});

// Delete a study plan
router.delete('/:id', async (req, res) => {
  try {
    await StudyPlan.findByIdAndDelete(req.params.id);
    res.json({ message: 'Study plan deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete study plan' });
  }
});

module.exports = router;