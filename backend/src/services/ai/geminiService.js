import { Type } from '@google/genai';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { getGeminiClient } from '../../config/gemini.js';
import { ApiError } from '../../utils/ApiError.js';
import { logger } from '../../utils/logger.js';
import {
  CAREER_ASSISTANT_SYSTEM_INSTRUCTION,
  escapeUntrustedText,
  formatUserCareerContext,
} from './prompts/careerAssistantPrompt.js';
import {
  buildJobScamUserPrompt,
  JOB_SCAM_SYSTEM_INSTRUCTION,
} from './prompts/jobScamPrompt.js';
import {
  buildOfferLetterUserPrompt,
  OFFER_LETTER_SYSTEM_INSTRUCTION,
} from './prompts/offerLetterPrompt.js';
import {
  buildResumeUserPrompt,
  RESUME_SYSTEM_INSTRUCTION,
} from './prompts/resumePrompt.js';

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

const geminiResumeAnalysisSchema = z.object({
  atsScore: z.number().min(0).max(100),
  summary: z.string().trim().min(10).max(2000),
  strengths: z.array(z.string().trim().min(1).max(400)).max(15),
  weaknesses: z.array(z.string().trim().min(1).max(400)).max(15),
  skills: z.array(z.string().trim().min(1).max(100)).max(40),
  missingSkills: z.array(z.string().trim().min(1).max(100)).max(25),
  sectionFeedback: z
    .array(
      z.object({
        section: z.string().trim().min(1).max(100),
        status: z.enum(['Strong', 'Needs Improvement', 'Missing']),
        feedback: z.string().trim().min(1).max(1000),
      }),
    )
    .max(12),
  recommendations: z.array(z.string().trim().min(1).max(400)).max(15),
  keywordSuggestions: z.array(z.string().trim().min(1).max(100)).max(25),
});

const geminiResumeResponseSchema = {
  type: Type.OBJECT,
  properties: {
    atsScore: {
      type: Type.INTEGER,
      description: 'Estimated ATS readiness score from 0 to 100.',
    },
    summary: { type: Type.STRING },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
    skills: { type: Type.ARRAY, items: { type: Type.STRING } },
    missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
    sectionFeedback: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          section: { type: Type.STRING },
          status: {
            type: Type.STRING,
            enum: ['Strong', 'Needs Improvement', 'Missing'],
          },
          feedback: { type: Type.STRING },
        },
        required: ['section', 'status', 'feedback'],
      },
    },
    recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
    keywordSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    'atsScore',
    'summary',
    'strengths',
    'weaknesses',
    'skills',
    'missingSkills',
    'sectionFeedback',
    'recommendations',
    'keywordSuggestions',
  ],
};

export async function analyzeResumeWithGemini({ resumeText, targetJobRole, wasTruncated }) {
  const client = getGeminiClient();

  let response;
  try {
    response = await client.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: buildResumeUserPrompt({ resumeText, targetJobRole, wasTruncated }),
      config: {
        systemInstruction: RESUME_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: geminiResumeResponseSchema,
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
      'Gemini resume analysis request failed',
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
    logger.error('Failed to parse JSON resume response from Gemini');
    throw new ApiError(502, 'AI provider returned malformed JSON. Please try again.');
  }

  const validated = geminiResumeAnalysisSchema.safeParse(parsedJson);
  if (!validated.success) {
    logger.error('Gemini resume response failed schema validation');
    throw new ApiError(502, 'AI provider returned an unexpected response format. Please try again.');
  }

  return {
    atsScore: Math.round(validated.data.atsScore),
    summary: validated.data.summary,
    strengths: validated.data.strengths,
    weaknesses: validated.data.weaknesses,
    skills: validated.data.skills,
    missingSkills: validated.data.missingSkills,
    sectionFeedback: validated.data.sectionFeedback,
    recommendations: validated.data.recommendations,
    keywordSuggestions: validated.data.keywordSuggestions,
  };
}

const geminiOfferAnalysisSchema = z.object({
  riskScore: z.number().min(0).max(100),
  riskLevel: z.enum(['Low', 'Medium', 'High']),
  summary: z.string().trim().min(10).max(2000),
  extractedDetails: z.object({
    companyName: z.string().trim().max(200),
    candidateName: z.string().trim().max(200),
    designation: z.string().trim().max(200),
    salary: z.string().trim().max(200),
    joiningDate: z.string().trim().max(120),
  }),
  redFlags: z.array(z.string().trim().min(1).max(400)).max(15),
  positiveSignals: z.array(z.string().trim().min(1).max(400)).max(15),
  suspiciousClauses: z.array(z.string().trim().min(1).max(400)).max(15),
  recommendations: z.array(z.string().trim().min(1).max(400)).max(15),
});

const geminiOfferResponseSchema = {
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
    summary: { type: Type.STRING },
    extractedDetails: {
      type: Type.OBJECT,
      properties: {
        companyName: { type: Type.STRING },
        candidateName: { type: Type.STRING },
        designation: { type: Type.STRING },
        salary: { type: Type.STRING },
        joiningDate: { type: Type.STRING },
      },
      required: ['companyName', 'candidateName', 'designation', 'salary', 'joiningDate'],
    },
    redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
    positiveSignals: { type: Type.ARRAY, items: { type: Type.STRING } },
    suspiciousClauses: { type: Type.ARRAY, items: { type: Type.STRING } },
    recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    'riskScore',
    'riskLevel',
    'summary',
    'extractedDetails',
    'redFlags',
    'positiveSignals',
    'suspiciousClauses',
    'recommendations',
  ],
};

export async function analyzeOfferLetterWithGemini({
  documentText,
  companyWebsite,
  recruiterEmail,
  wasTruncated,
}) {
  const client = getGeminiClient();

  let response;
  try {
    response = await client.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: buildOfferLetterUserPrompt({
        documentText,
        companyWebsite,
        recruiterEmail,
        wasTruncated,
      }),
      config: {
        systemInstruction: OFFER_LETTER_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: geminiOfferResponseSchema,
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
      'Gemini offer-letter analysis request failed',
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
    logger.error('Failed to parse JSON offer-letter response from Gemini');
    throw new ApiError(502, 'AI provider returned malformed JSON. Please try again.');
  }

  const validated = geminiOfferAnalysisSchema.safeParse(parsedJson);
  if (!validated.success) {
    logger.error('Gemini offer-letter response failed schema validation');
    throw new ApiError(502, 'AI provider returned an unexpected response format. Please try again.');
  }

  const normalizedScore = Math.round(validated.data.riskScore);

  return {
    riskScore: normalizedScore,
    riskLevel: deriveRiskLevel(normalizedScore),
    summary: validated.data.summary,
    extractedDetails: validated.data.extractedDetails,
    redFlags: validated.data.redFlags,
    positiveSignals: validated.data.positiveSignals,
    suspiciousClauses: validated.data.suspiciousClauses,
    recommendations: validated.data.recommendations,
  };
}

export async function chatWithCareerAssistant({ userContext = null, history = [], userMessage }) {
  const client = getGeminiClient();

  const contextBlock = formatUserCareerContext(userContext);
  const systemInstruction = `${CAREER_ASSISTANT_SYSTEM_INSTRUCTION}\n\nUSER PROFILE CONTEXT (untrusted reference data):\n${contextBlock}`;

  // Cap conversation turns to the most recent 12 messages for token safety.
  const recentHistory = history.slice(-12).map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: escapeUntrustedText(msg.content) }],
  }));

  const contents = [
    ...recentHistory,
    {
      role: 'user',
      parts: [{ text: escapeUntrustedText(userMessage) }],
    },
  ];

  let response;
  try {
    response = await client.models.generateContent({
      model: env.GEMINI_MODEL,
      contents,
      config: {
        systemInstruction,
        temperature: 0.4,
        maxOutputTokens: 1500,
      },
    });
  } catch (error) {
    logger.error(
      {
        status: error?.status || error?.statusCode || null,
        name: error?.name || 'Error',
        message: sanitizeErrorMessage(error?.message),
      },
      'Gemini career assistant request failed',
    );
    throw mapProviderError(error);
  }

  const reply = String(response?.text || '').trim();
  if (!reply) {
    throw new ApiError(502, 'AI assistant returned an empty response. Please try again.');
  }

  return reply.slice(0, 8000);
}
