import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { logger } from '../utils/logger.js';
import { recordEventNotification } from './notificationService.js';

const SCHEDULER_INTERVAL_MS = 60 * 1000;
const INTERVIEW_LOOKAHEAD_MS = 24 * 60 * 60 * 1000;
const FOLLOW_UP_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

let intervalHandle = null;
let isRunning = false;

export function buildInterviewDedupeKey(applicationId, interviewDate) {
  return `interview:${applicationId}:${new Date(interviewDate).toISOString()}`;
}

export function buildFollowUpDedupeKey(applicationId, applicationDate) {
  return `followup:${applicationId}:${new Date(applicationDate).toISOString().slice(0, 10)}`;
}

export async function runReminderSweep(now = new Date()) {
  if (mongoose.connection.readyState !== 1 || isRunning) {
    return { interviewsChecked: 0, followUpsChecked: 0 };
  }

  isRunning = true;
  try {
    const upcomingCutoff = new Date(now.getTime() + INTERVIEW_LOOKAHEAD_MS);
    const followUpCutoff = new Date(now.getTime() - FOLLOW_UP_AFTER_MS);

    const [upcomingInterviews, followUpApps] = await Promise.all([
      Application.find({
        interviewDate: { $gte: now, $lte: upcomingCutoff },
        status: { $nin: ['Rejected'] },
      }).select('_id userId jobTitle companyName interviewDate'),
      Application.find({
        status: 'Applied',
        interviewDate: null,
        applicationDate: { $lte: followUpCutoff },
      }).select('_id userId jobTitle companyName applicationDate'),
    ]);

    for (const app of upcomingInterviews) {
      const formattedTime = new Date(app.interviewDate).toISOString().slice(0, 16).replace('T', ' ');
      await recordEventNotification(app.userId, {
        title: `Upcoming interview: ${app.jobTitle}`,
        message: `Your interview with ${app.companyName} is scheduled for ${formattedTime} UTC.`,
        type: 'upcoming_interview',
        relatedResourceId: app._id.toString(),
        dedupeKey: buildInterviewDedupeKey(app._id.toString(), app.interviewDate),
      });
    }

    for (const app of followUpApps) {
      await recordEventNotification(app.userId, {
        title: `Follow up: ${app.jobTitle}`,
        message: `It has been at least 7 days since you applied to ${app.companyName}. Consider sending a polite follow-up.`,
        type: 'application_follow_up',
        relatedResourceId: app._id.toString(),
        dedupeKey: buildFollowUpDedupeKey(app._id.toString(), app.applicationDate),
      });
    }

    return {
      interviewsChecked: upcomingInterviews.length,
      followUpsChecked: followUpApps.length,
    };
  } catch (error) {
    logger.warn({ err: error }, 'Reminder scheduler sweep failed');
    return { interviewsChecked: 0, followUpsChecked: 0 };
  } finally {
    isRunning = false;
  }
}

export function startReminderScheduler() {
  if (intervalHandle) {
    return;
  }

  runReminderSweep();
  intervalHandle = setInterval(() => {
    runReminderSweep();
  }, SCHEDULER_INTERVAL_MS);

  // Allow Node process to exit cleanly if only the scheduler timer remains.
  if (typeof intervalHandle.unref === 'function') {
    intervalHandle.unref();
  }

  logger.info('In-app reminder scheduler started');
}

export function stopReminderScheduler() {
  if (intervalHandle) {
    clearInterval(intervalHandle);
    intervalHandle = null;
    logger.info('In-app reminder scheduler stopped');
  }
}
