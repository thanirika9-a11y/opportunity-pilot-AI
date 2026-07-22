const { GoogleGenAI } = require('@google/genai');
require('dotenv').config({ path: '../.env' });

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function test() {
  const models = ['gemini-2.0-flash', 'gemini-2.5', 'gemini-1.5-pro', 'gemini-2.0-flash-lite-preview-02-05'];
  for (const model of models) {
    try {
      console.log(`Testing with ${model}...`);
      const response = await ai.models.generateContent({
        model: model,
        contents: 'Hello, reply with one word "Success"',
      });
      console.log(`${model} Response:`, response.text);
      break; // Stop if successful
    } catch (err) {
      console.error(`${model} failed:`, err.message);
    }
  }
}

test();
