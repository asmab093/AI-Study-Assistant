const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const conversationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  title: { type: String, default: 'New Conversation' },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', default: null },
  topicId: { type: String, default: null },
  difficulty: { type: String, default: 'Beginner' }, // Beginner, Intermediate, University, Advanced
  messages: [messageSchema]
}, { timestamps: true });

module.exports = mongoose.model('Conversation', conversationSchema);