import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export function getHealth(_req, res) {
  const dbStateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const database = env.MONGO_URI
    ? dbStateMap[mongoose.connection.readyState] || 'unknown'
    : 'not_configured';

  const payload = {
    status: 'ok',
    service: 'jobshield-api',
    uptime: Math.round(process.uptime() * 100) / 100,
    database,
    timestamp: new Date().toISOString(),
  };

  res.status(200).json(new ApiResponse(200, 'Service is healthy', payload));
}
