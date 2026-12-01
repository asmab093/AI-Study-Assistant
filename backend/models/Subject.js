const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  progress: { type: Number, default: 0 },
  notes: [{ title: String, content: String, createdAt: { type: Date, default: Date.now } }],
  flashcards: [{ question: String, answer: String }],
  quizzes: [{ question: String, options: [String], correctAnswer: String }]
});

const subjectSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  semester: { type: String, default: 'Semester 1' }, // Default to Semester 1
  name: { type: String, required: true },
  description: { type: String, default: '' },
  topics: [topicSchema],
  progress: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Subject', subjectSchema);