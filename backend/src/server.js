import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import {
  startReminderScheduler,
  stopReminderScheduler,
} from './services/reminderScheduler.js';
import { logger } from './utils/logger.js';

let server;

async function startServer() {
  try {
    const connected = await connectDatabase();
    if (connected) {
      startReminderScheduler();
    }

    server = app.listen(env.PORT, (error) => {
      if (error) {
        logger.fatal({ err: error, port: env.PORT }, 'Failed to bind HTTP server');
        process.exit(1);
      }

      logger.info(`JobShield AI API listening on http://localhost:${env.PORT}`);
    });
  } catch (error) {
    logger.fatal({ err: error }, 'Failed to start server');
    process.exit(1);
  }
}

async function shutdown(signal) {
  logger.info({ signal }, 'Shutting down gracefully');
  stopReminderScheduler();

  if (server) {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    return;
  }

  await disconnectDatabase();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
