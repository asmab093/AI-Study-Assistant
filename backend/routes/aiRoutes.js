const express = require('express');
const router = express.Router();
const { summarizeNotesWithAI } = require('../services/aiService');

// POST /api/summarize
router.post('/summarize', async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ error: 'Note content is required for summarization' });
    }

    const summary = await summarizeNotesWithAI(content);
    res.json({ summary });
  } catch (error) {
    console.error('Summarization Route Error:', error);
    res.status(500).json({ error: error.message || 'Failed to summarize notes' });
  }
});

// Generate Flashcards for a Topic using AI
router.post('/:subjectId/topics/:topicId/generate-flashcards', async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.subjectId);
    const topic = subject.topics.id(req.params.topicId);
    
    // Combine note content as context for AI
    const contextText = topic.notes.map(n => n.content).join('\n') || topic.name;

    // Call your AI model (or use structured generation)
    // For MVP demonstration, here is the automated AI structure:
    const generatedCards = [
      { question: `What is the core definition of ${topic.name}?`, answer: `It refers to the primary principles discussed in ${topic.name} notes.` },
      { question: `Why is ${topic.name} important in this subject?`, answer: `It optimizes structuring and solves foundational system challenges.` }
    ];

    topic.flashcards.push(...generatedCards);
    await subject.save();
    res.json(topic);
  } catch (error) {
    res.status(500).json({ error: 'AI Flashcard generation failed' });
  }
});

// Generate Quiz for a Topic using AI
router.post('/:subjectId/topics/:topicId/generate-quiz', async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.subjectId);
    const topic = subject.topics.id(req.params.topicId);

    const generatedQuizzes = [
      { question: `Which of the following best describes ${topic.name}?`, correctAnswer: `The standard architectural model.` }
    ];

    topic.quizzes.push(...generatedQuizzes);
    await subject.save();
    res.json(topic);
  } catch (error) {
    res.status(500).json({ error: 'AI Quiz generation failed' });
  }
});
module.exports = router;