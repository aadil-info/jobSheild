import { Type } from '@google/genai';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { getGeminiClient } from '../../config/gemini.js';
import { ApiError } from '../../utils/ApiError.js';
import { logger } from '../../utils/logger.js';
import {
  buildJobScamUserPrompt,
  JOB_SCAM_SYSTEM_INSTRUCTION,
} from './prompts/jobScamPrompt.js';

const geminiJobAnalysisSchema = z.object({
  riskScore: z.number().min(0).max(100),
  riskLevel: z.enum(['Low', 'Medium', 'High']),
  summary: z.string().trim().min(10).max(2000),
  redFlags: z.array(z.string().trim().min(1).max(400)).max(15),
  positiveSignals: z.array(z.string().trim().min(1).max(400)).max(15),
  recommendations: z.array(z.string().trim().min(1).max(400)).max(15),
});

const geminiResponseSchema = {
  type: Type.OBJECT,
  properties: {
    riskScore: {
      type: Type.INTEGER,
      description: 'Preliminary risk score from 0 (lowest) to 100 (highest).',
    },
    riskLevel: {
      type: Type.STRING,
      enum: ['Low', 'Medium', 'High'],
    },
    summary: {
      type: Type.STRING,
      description: 'Concise preliminary assessment noting any missing information.',
    },
    redFlags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    positiveSignals: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    recommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'riskScore',
    'riskLevel',
    'summary',
    'redFlags',
    'positiveSignals',
    'recommendations',
  ],
};

function deriveRiskLevel(score) {
  if (score >= 70) return 'High';
  if (score >= 35) return 'Medium';
  return 'Low';
}

function sanitizeErrorMessage(message) {
  return String(message || '').replace(/AIza[0-9A-Za-z_-]+/g, '[REDACTED]');
}

function mapProviderError(error) {
  if (error instanceof ApiError) {
    return error;
  }

  const status = error?.status || error?.statusCode;
  const message = sanitizeErrorMessage(error?.message);

  if (status === 429 || /quota|rate limit|resource_exhausted/i.test(message)) {
    return new ApiError(
      429,
      'AI provider rate limit or quota reached. Please wait a moment and try again.',
    );
  }

  if (status === 401 || status === 403 || /api[_ ]?key|unauthorized|permission/i.test(message)) {
    return new ApiError(
      502,
      'AI provider rejected the configured API credentials. Check GEMINI_API_KEY in backend/.env.',
    );
  }

  if (status === 404 || /no longer available|not_found|model.*not found/i.test(message)) {
    return new ApiError(
      502,
      'Configured Gemini model is unavailable. Update GEMINI_MODEL in backend/.env.',
    );
  }

  return new ApiError(
    502,
    'AI analysis service is temporarily unavailable. Please try again later.',
  );
}

export async function analyzeJobWithGemini(jobInput) {
  const client = getGeminiClient();

  let response;
  try {
    response = await client.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: buildJobScamUserPrompt(jobInput),
      config: {
        systemInstruction: JOB_SCAM_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: geminiResponseSchema,
        temperature: 0.2,
      },
    });
  } catch (error) {
    logger.error(
      {
        status: error?.status || error?.statusCode || null,
        name: error?.name || 'Error',
        message: sanitizeErrorMessage(error?.message),
      },
      'Gemini API request failed',
    );
    throw mapProviderError(error);
  }

  const rawText = response?.text;
  if (!rawText) {
    throw new ApiError(502, 'AI provider returned an empty response. Please try again.');
  }

  let parsedJson;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    logger.error('Failed to parse JSON response from Gemini');
    throw new ApiError(502, 'AI provider returned malformed JSON. Please try again.');
  }

  const validated = geminiJobAnalysisSchema.safeParse(parsedJson);
  if (!validated.success) {
    logger.error({ issues: validated.error.issues }, 'Gemini response failed schema validation');
    throw new ApiError(502, 'AI provider returned an unexpected response format. Please try again.');
  }

  const normalizedScore = Math.round(validated.data.riskScore);

  return {
    riskScore: normalizedScore,
    riskLevel: deriveRiskLevel(normalizedScore),
    summary: validated.data.summary,
    redFlags: validated.data.redFlags,
    positiveSignals: validated.data.positiveSignals,
    recommendations: validated.data.recommendations,
  };
}
