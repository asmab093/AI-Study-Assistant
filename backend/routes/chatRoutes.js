const express = require('express');
const router = express.Router();
const Conversation = require('../models/Conversation');
const { chatWithAITutor } = require('../services/aiService');

// Get all conversations for history sidebar/list
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    const query = userId ? { userId } : {};
    const conversations = await Conversation.find(query)
      .sort({ updatedAt: -1 })
      .select('title updatedAt subjectId topicId difficulty');

    res.json(conversations);
  } catch (error) {
    console.error('Fetch Conversations Error:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// Get a single conversation with messages
router.get('/:id', async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });

    res.json(conversation);
  } catch (error) {
    console.error('Fetch Conversation Error:', error);
    res.status(500).json({ error: 'Failed to fetch conversation' });
  }
});

// Send a message and get an AI response
router.post('/', async (req, res) => {
  try {
    const { conversationId, userId, message, subjectId, topicId, difficulty } = req.body;
    if (!message) return res.status(400).json({ error: 'Message content is required' });

    let conversation;

    if (conversationId) {
      conversation = await Conversation.findById(conversationId);
      if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
    } else {
      conversation = new Conversation({
        userId: userId || null,
        title: message.length > 30 ? message.substring(0, 30) + '...' : message,
        subjectId: subjectId || null,
        topicId: topicId || null,
        difficulty: difficulty || 'Beginner',
        messages: []
      });
    }

    if (difficulty) conversation.difficulty = difficulty;

    conversation.messages.push({ role: 'user', content: message });

    const aiResponseText = await chatWithAITutor(conversation.messages, conversation.difficulty);

    conversation.messages.push({ role: 'assistant', content: aiResponseText });

    await conversation.save();
    res.json(conversation);
  } catch (error) {
    console.error('Chat AI Error:', error);
    res.status(500).json({ error: error.message || 'Failed to process chat message' });
  }
});

// Delete a conversation
router.delete('/:id', async (req, res) => {
  try {
    await Conversation.findByIdAndDelete(req.params.id);
    res.json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    console.error('Delete Conversation Error:', error);
    res.status(500).json({ error: 'Failed to delete conversation' });
  }
});

module.exports = router;