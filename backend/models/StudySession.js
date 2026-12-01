const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  subjectName: { type: String, required: true },
  topicName: { type: String, default: 'General Study' },
  durationMinutes: { type: Number, required: true },
  date: { type: String, required: true },
  completed: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('StudySession', studySessionSchema);