const express = require('express');
const router = express.Router();
const Note = require('../models/Note');
const { generateStudyAids } = require('../services/geminiService');

// Route: Upload/Create note using JSON payload
router.post('/upload', async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content is provided is required' });
    }

    // Generate AI study aids (Summary, Flashcards, Quiz) using Gemini
    const studyAids = await generateStudyAids(content);

    // Save Note to MongoDB
    const newNote = new Note({
      title: title || 'Untitled Note',
      content: content,
      summary: studyAids.summary,
      fileUrl: null
    });

    await newNote.save();

    res.status(201).json({
      message: 'Note processed and saved successfully!',
      note: newNote,
      flashcards: studyAids.flashcards,
      quiz: studyAids.quiz
    });
  } catch (error) {
    console.error('Note Processing Error:', error);
    res.status(500).json({ error: error.message || 'Internal server error during note processing' });
  }
});

// Route: Get all saved notes
router.get('/', async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

module.exports = router;