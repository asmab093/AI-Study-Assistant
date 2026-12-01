const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODEL_CANDIDATES = [
  process.env.GEMINI_MODEL,
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.6-flash',
].filter(Boolean);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getErrorStatus(error) {
  return (
    error?.status ||
    error?.statusCode ||
    error?.error?.code ||
    null
  );
}

function isRetryableError(error) {
  const status = getErrorStatus(error);
  const msg = JSON.stringify(error || '') + ' ' + (error?.message || '');
  return (
    status === 429 ||
    status === 404 ||
    status === 500 ||
    status === 503 ||
    msg.includes('429') ||
    msg.includes('404') ||
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('NOT_FOUND') ||
    msg.toLowerCase().includes('high demand') ||
    msg.toLowerCase().includes('overloaded') ||
    msg.toLowerCase().includes('quota')
  );
}

async function generateWithFallback(params) {
  let sawQuota = false;
  let sawOverload = false;

  for (const modelName of MODEL_CANDIDATES) {
    // Try up to 2 quick backoff attempts per model for transient 503 spikes
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await ai.models.generateContent({
          ...params,
          model: modelName,
        });
      } catch (error) {
        const status = getErrorStatus(error);
        const msg = (error?.message || '') + JSON.stringify(error?.error || '');

        if (status === 429 || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
          sawQuota = true;
          break; // Move straight to next model's quota bucket
        }

        if (status === 503 || msg.includes('503') || msg.includes('UNAVAILABLE')) {
          sawOverload = true;
          if (attempt === 0) {
            const jitter = Math.floor(Math.random() * 400);
            await sleep(1000 + jitter);
            continue;
          }
          break; // Move to next model if still overloaded
        }

        if (status === 404 || msg.includes('404') || msg.includes('NOT_FOUND')) {
          break; // Model unavailable, try next model
        }

        if (!isRetryableError(error)) {
          throw error;
        }
      }
    }
  }

  if (sawOverload && !sawQuota) {
    const err = new Error(
      'Gemini models are experiencing heavy traffic right now. Please wait a moment and try again.'
    );
    err.status = 503;
    throw err;
  }

  const err = new Error(
    'Daily Gemini free-tier quota reached across available models. Please try again after 1:00 PM PKT.'
  );
  err.status = 429;
  throw err;
}

async function generateFlashcardsFromAI(topicName, noteContent) {
  try {
    const response = await generateWithFallback({
      contents: `Based on the following notes for the topic "${topicName}", generate exactly 10 study flashcards. Return strictly as a valid JSON array of 10 objects with "question" and "answer" keys, with no extra markdown formatting or backticks. Notes: ${noteContent}`,
    });

    const rawText = (response?.text ?? '').replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(rawText);
  } catch (error) {
    console.error('Gemini Flashcard Error Details:', error);
    throw error;
  }
}

async function generateQuizFromAI(topicName, noteContent) {
  try {
    const response = await generateWithFallback({
      contents: `Based on the following notes for "${topicName}", generate exactly 10 multiple-choice quiz questions. Return strictly as a valid JSON array of exactly 10 objects. Each object must have:
- "question" (string)
- "options" (an array of exactly 4 unique choice strings)
- "correctAnswer" (string that must exactly match one item in the "options" array)
      Ensure every question has exactly 4 unique options and that correctAnswer exactly matches one option. Do not include any explanation, markdown formatting, or backticks. Notes: ${noteContent}`,
    });

    const rawText = response?.text ?? '';
    const cleanedText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Gemini Quiz Error Details:', error);
    throw error;
  }
}

async function chatWithAITutor(messagesHistory, difficulty = 'Beginner') {
  try {
    const systemInstruction = `You are an AI university study tutor. Explain technical concepts clearly and accurately. Adapt explanations to the student's level (${difficulty} mode). Use examples when useful. Do not simply give answers to educational problems when guiding the student would be beneficial.`;

    const formattedContents = messagesHistory.map((msg) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    const response = await generateWithFallback({
      contents: formattedContents,
      config: {
        systemInstruction,
      },
    });

    return response.text;
  } catch (error) {
    console.error('Gemini Chat Error Details:', error);
    throw error;
  }
}

async function summarizeNotesWithAI(noteContent) {
  try {
    const systemInstruction =
      'You are an expert academic summarizer. Condense the provided notes into clear bullet points, key takeaways, and concise revision notes suitable for a university student.';

    const response = await generateWithFallback({
      contents: [{ role: 'user', parts: [{ text: noteContent }] }],
      config: {
        systemInstruction,
      },
    });

    return response.text;
  } catch (error) {
    console.error('Gemini Summarize Error:', error);
    throw error;
  }
}

module.exports = {
  generateFlashcardsFromAI,
  generateQuizFromAI,
  chatWithAITutor,
  summarizeNotesWithAI,
};