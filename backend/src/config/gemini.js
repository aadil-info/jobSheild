import { GoogleGenAI } from '@google/genai';
import { ApiError } from '../utils/ApiError.js';
import { env } from './env.js';

let geminiClient = null;
let cachedKey = null;

export function isGeminiConfigured() {
  return Boolean(
    env.GEMINI_API_KEY &&
      env.GEMINI_API_KEY.trim().length > 10 &&
      !/replace_with|your_gemini/i.test(env.GEMINI_API_KEY),
  );
}

export function getGeminiClient() {
  if (!isGeminiConfigured()) {
    throw new ApiError(
      503,
      'AI analysis service is not configured. Set a valid GEMINI_API_KEY in backend/.env.',
    );
  }

  if (!geminiClient || cachedKey !== env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    cachedKey = env.GEMINI_API_KEY;
  }

  return geminiClient;
}
