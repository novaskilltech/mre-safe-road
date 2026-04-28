import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY || '';

if (!apiKey) {
  console.warn('WARNING: GEMINI_API_KEY is not set. AI features will use mocks.');
}

export const genAI = new GoogleGenerativeAI(apiKey);

export const getModel = (modelName = 'gemini-1.5-flash') => {
  return genAI.getGenerativeModel({ model: modelName });
};
