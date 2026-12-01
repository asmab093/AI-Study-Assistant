const mongoose = require('mongoose');

const studyPlanSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  title: { type: String, required: true },
  subjectName: { type: String, required: true },
  date: { type: String, required: true }, // e.g., "2026-09-05"
  time: { type: String, default: '10:00 AM' },
  completed: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('StudyPlan', studyPlanSchema);