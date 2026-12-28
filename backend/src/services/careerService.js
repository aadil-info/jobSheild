import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { CareerConversation } from '../models/CareerConversation.js';
import { ResumeAnalysis } from '../models/ResumeAnalysis.js';
import { ApiError } from '../utils/ApiError.js';
import { chatWithCareerAssistant } from './ai/geminiService.js';

function ensureDatabaseReady() {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(
      503,
      'Database is not connected. Configure MONGO_URI and ensure MongoDB is running.',
    );
  }
}

function buildConversationTitle(message) {
  const cleaned = String(message || '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 60) return cleaned || 'New conversation';
  return `${cleaned.slice(0, 57)}...`;
}

async function fetchUserCareerContext(userId) {
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [latestResume, recentApplications] = await Promise.all([
    ResumeAnalysis.findOne({ userId: userObjectId })
      .sort({ createdAt: -1 })
      .select('targetJobRole atsScore skills missingSkills weaknesses'),
    Application.find({ userId: userObjectId })
      .sort({ applicationDate: -1 })
      .limit(8)
      .select('jobTitle jobType status'),
  ]);

  return {
    resume: latestResume
      ? {
          targetJobRole: latestResume.targetJobRole,
          atsScore: latestResume.atsScore,
          skills: latestResume.skills || [],
          missingSkills: latestResume.missingSkills || [],
          weaknesses: latestResume.weaknesses || [],
        }
      : null,
    applications: recentApplications.map((app) => ({
      jobTitle: app.jobTitle,
      jobType: app.jobType,
      status: app.status,
    })),
  };
}

export async function sendCareerMessage(
  userId,
  { message, conversationId = '', includeContext = true },
) {
  ensureDatabaseReady();

  let conversation = null;
  if (conversationId) {
    conversation = await CareerConversation.findOne({ _id: conversationId, userId });
    if (!conversation) {
      throw new ApiError(404, 'Conversation not found.');
    }
  }

  const userContext = includeContext ? await fetchUserCareerContext(userId) : null;
  const history = conversation ? conversation.messages : [];

  const assistantReply = await chatWithCareerAssistant({
    userContext,
    history,
    userMessage: message,
  });

  const now = new Date();
  const userMsg = { role: 'user', content: message, timestamp: now };
  const assistantMsg = { role: 'assistant', content: assistantReply, timestamp: new Date() };

  if (!conversation) {
    conversation = await CareerConversation.create({
      userId,
      title: buildConversationTitle(message),
      messages: [userMsg, assistantMsg],
    });
  } else {
    conversation.messages.push(userMsg, assistantMsg);
    await conversation.save();
  }

  return {
    conversation: conversation.toPublicJSON(),
    reply: assistantReply,
  };
}

export async function listUserConversations(userId, { page = 1, limit = 20 } = {}) {
  ensureDatabaseReady();

  const skip = (page - 1) * limit;
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [conversations, total] = await Promise.all([
    CareerConversation.find({ userId: userObjectId })
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit),
    CareerConversation.countDocuments({ userId: userObjectId }),
  ]);

  return {
    conversations: conversations.map((item) => item.toSummaryJSON()),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getUserConversationById(userId, conversationId) {
  ensureDatabaseReady();

  const conversation = await CareerConversation.findOne({ _id: conversationId, userId });
  if (!conversation) {
    throw new ApiError(404, 'Conversation not found.');
  }

  return conversation.toPublicJSON();
}

export async function deleteUserConversation(userId, conversationId) {
  ensureDatabaseReady();

  const deleted = await CareerConversation.findOneAndDelete({ _id: conversationId, userId });
  if (!deleted) {
    throw new ApiError(404, 'Conversation not found.');
  }

  return { id: deleted._id.toString() };
}
