import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { signAuthToken } from '../utils/jwt.js';

function ensureDatabaseReady() {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(
      503,
      'Database is not connected. Configure MONGO_URI and ensure MongoDB is reachable.',
    );
  }
}

export async function registerUser({ name, email, password }) {
  ensureDatabaseReady();

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({ name, email, password });
  const token = signAuthToken({ sub: user._id.toString(), role: user.role });

  return {
    user: user.toPublicJSON(),
    token,
  };
}

export async function loginUser({ email, password }) {
  ensureDatabaseReady();

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signAuthToken({ sub: user._id.toString(), role: user.role });

  return {
    user: user.toPublicJSON(),
    token,
  };
}
