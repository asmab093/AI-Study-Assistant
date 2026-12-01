const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function askAIWithContext(prompt, noteContent = '') {
  try {
    const fullPrompt = noteContent
      ? `Use the following study notes as context:\n"""${noteContent}"""\n\nUser Question: ${prompt}`
      : prompt;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash', // Updated to current model
      contents: fullPrompt,
    });

    return response.text;
  } catch (error) {
    console.error('Gemini API Error details:', error);
    throw new Error('Failed to generate response from AI');
  }
}

async function generateStudyAids(textContent) {
  try {
    const prompt = `Analyze the following study notes and return a valid JSON object containing:
    1. "summary": A concise structured summary of the key concepts.
    2. "flashcards": An array of 5 objects with "question" and "answer" properties.
    3. "quiz": An array of 3 multiple-choice questions, each with "question", "options" (array of 4 choices), and "correctAnswer".

    Notes:
    """${textContent}"""`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash', // Updated to current model
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error('Gemini Study Aid Generation Error details:', error);
    throw new Error('Failed to generate study aids');
  }
}

module.exports = { askAIWithContext, generateStudyAids };