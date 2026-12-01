const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const { generateFlashcardsFromAI, generateQuizFromAI } = require('../services/aiService');

const ensureTopicContentArrays = (topic) => {
  topic.notes = Array.isArray(topic.notes) ? topic.notes : [];
  topic.flashcards = Array.isArray(topic.flashcards) ? topic.flashcards : [];
  topic.quizzes = Array.isArray(topic.quizzes) ? topic.quizzes : [];
  return topic;
};

// Get all subjects for a user
router.get('/', async (req, res) => {
  try {
    const subjects = await Subject.find().sort({ createdAt: -1 });
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch subjects' });
  }
});

// Add a new subject
router.post('/', async (req, res) => {
  try {
    const { semester, name, userId } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Subject name is required' });
    }

    const newSubject = new Subject({
      userId: userId || null,
      semester: semester || 'Semester 1',
      name,
      topics: [],
      progress: 0
    });

    await newSubject.save();
    res.status(201).json(newSubject);
  } catch (error) {
    console.error('Subject Creation Error:', error);
    res.status(500).json({ error: 'Failed to create subject' });
  }
});

// Add content (Notes/Flashcards/Quiz) to a specific topic
router.post('/:subjectId/topics/:topicId/content', async (req, res) => {
  try {
    const { type, data } = req.body;
    const subject = await Subject.findById(req.params.subjectId);
    if (!subject) return res.status(404).json({ error: 'Subject not found' });

    const topic = subject.topics.id(req.params.topicId);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    ensureTopicContentArrays(topic);

    if (type === 'notes') topic.notes.push(data);
    else if (type === 'flashcards') topic.flashcards.push(data);
    else if (type === 'quizzes') topic.quizzes.push(data);
    else return res.status(400).json({ error: 'Invalid content type' });

    await subject.save();
    res.json(topic);
  } catch (error) {
    console.error('Topic Content Error:', error);
    res.status(500).json({ error: 'Failed to update topic content' });
  }
});

// AI Flashcard Route
router.post('/:subjectId/topics/:topicId/generate-flashcards', async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.subjectId);
    if (!subject) return res.status(404).json({ error: 'Subject not found' });

    const topic = subject.topics.id(req.params.topicId);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    ensureTopicContentArrays(topic);

    const noteContext = (topic.notes || []).map(n => n && n.content ? n.content : '').join('\n') || topic.name;
    const aiCards = await generateFlashcardsFromAI(topic.name, noteContext);

    topic.flashcards.push(...(Array.isArray(aiCards) ? aiCards : []));
    await subject.save();
    res.json(topic);
  } catch (error) {
    console.error('AI Flashcard Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// AI Quiz Route
router.post('/:subjectId/topics/:topicId/generate-quiz', async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.subjectId);
    if (!subject) return res.status(404).json({ error: 'Subject not found' });

    const topic = subject.topics.id(req.params.topicId);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    ensureTopicContentArrays(topic);

    const noteContext = (topic.notes || []).map(n => n && n.content ? n.content : '').join('\n') || topic.name;
    const aiQuiz = await generateQuizFromAI(topic.name, noteContext);

    if (Array.isArray(aiQuiz)) {
      topic.quizzes.push(...aiQuiz);
    } else if (aiQuiz) {
      topic.quizzes.push(aiQuiz);
    }
    
    await subject.save();
    res.json(topic);
  } catch (error) {
    console.error('AI Quiz Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Submit a quiz answer/result and update topic mastery and subject progress
router.post('/:subjectId/topics/:topicId/submit-quiz', async (req, res) => {
  try {
    const { scoreEarned, totalQuestions } = req.body;
    const score = Number(scoreEarned);
    const total = Number(totalQuestions);

    if (!Number.isFinite(score) || !Number.isFinite(total) || total <= 0 || score < 0 || score > total) {
      return res.status(400).json({
        error: 'scoreEarned must be between 0 and totalQuestions, and totalQuestions must be greater than 0'
      });
    }

    const subject = await Subject.findById(req.params.subjectId);
    if (!subject) return res.status(404).json({ error: 'Subject not found' });

    const topic = subject.topics.id(req.params.topicId);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    topic.progress = Math.round((score / total) * 100);

    const totalProgress = subject.topics.reduce(
      (sum, currentTopic) => sum + (Number(currentTopic.progress) || 0),
      0
    );
    subject.progress = subject.topics.length > 0
      ? Math.round(totalProgress / subject.topics.length)
      : 0;

    await subject.save();

    // Return the updated documents so the frontend can update immediately.
    res.json({ subject, topic });
  } catch (error) {
    console.error('Progress Update Error:', error);
    res.status(500).json({ error: 'Failed to update mastery' });
  }
});

// Clear quizzes to allow retaking a fresh quiz
router.post('/:subjectId/topics/:topicId/clear-quiz', async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.subjectId);
    if (!subject) return res.status(404).json({ error: 'Subject not found' });

    const topic = subject.topics.id(req.params.topicId);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    topic.quizzes = [];
    topic.progress = 0;

    // Recalculate overall subject progress
    const totalProgress = subject.topics.reduce((sum, t) => sum + (Number(t.progress) || 0), 0);
    subject.progress = subject.topics.length > 0 ? Math.round(totalProgress / subject.topics.length) : 0;

    await subject.save();
    res.json(topic);
  } catch (error) {
    console.error('Clear Quiz Error:', error);
    res.status(500).json({ error: 'Failed to reset quiz' });
  }
});

// Clear flashcards to allow generating a fresh set
router.post('/:subjectId/topics/:topicId/clear-flashcards', async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.subjectId);
    if (!subject) return res.status(404).json({ error: 'Subject not found' });

    const topic = subject.topics.id(req.params.topicId);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    topic.flashcards = [];
    await subject.save();
    res.json(topic);
  } catch (error) {
    console.error('Clear Flashcards Error:', error);
    res.status(500).json({ error: 'Failed to reset flashcards' });
  }
});

// Add a topic to a subject
router.post('/:id/topics', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Topic name is required' });

    const subject = await Subject.findById(req.params.id);
    if (!subject) return res.status(404).json({ error: 'Subject not found' });

    subject.topics.push({
      name,
      notes: [],
      flashcards: [],
      quizzes: [],
      notesCount: 0,
      flashcardsCount: 0,
      quizzesCount: 0
    });
    await subject.save();

    res.json(subject);
  } catch (error) {
    console.error('Add Topic Error:', error);
    res.status(500).json({ error: 'Failed to add topic' });
  }
});

module.exports = router;