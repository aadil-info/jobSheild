import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { BCRYPT_SALT_ROUNDS } from '../constants/auth.js';

export const EXPERIENCE_LEVELS = [
  '',
  'Entry-level',
  'Junior',
  'Mid-level',
  'Senior',
  'Lead',
  'Executive',
];

export const THEME_PREFERENCES = ['light', 'dark', 'system'];

function buildAvatarUrl(avatar) {
  if (!avatar?.key) {
    return null;
  }
  return `/api/v1/users/profile/avatar/${encodeURIComponent(avatar.key)}`;
}

const careerSchema = new mongoose.Schema(
  {
    currentRole: { type: String, trim: true, maxlength: 100, default: '' },
    targetRole: { type: String, trim: true, maxlength: 100, default: '' },
    experienceLevel: { type: String, enum: EXPERIENCE_LEVELS, default: '' },
    skills: {
      type: [{ type: String, trim: true, maxlength: 50 }],
      default: [],
      validate: {
        validator: (value) => Array.isArray(value) && value.length <= 30,
        message: 'You can add up to 30 technical skills.',
      },
    },
    preferredLocation: { type: String, trim: true, maxlength: 120, default: '' },
    expectedSalary: { type: String, trim: true, maxlength: 60, default: '' },
    linkedinUrl: { type: String, trim: true, maxlength: 300, default: '' },
    githubUrl: { type: String, trim: true, maxlength: 300, default: '' },
    portfolioUrl: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { _id: false },
);

const preferencesSchema = new mongoose.Schema(
  {
    emailNotifications: { type: Boolean, default: true },
    interviewReminders: { type: Boolean, default: true },
    followUpReminders: { type: Boolean, default: true },
    theme: { type: String, enum: THEME_PREFERENCES, default: 'light' },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name must be at most 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email is too long'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    tokenVersion: {
      type: Number,
      default: 0,
      select: false,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [30, 'Phone number is too long'],
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location is too long'],
      default: '',
    },
    headline: {
      type: String,
      trim: true,
      maxlength: [140, 'Headline is too long'],
      default: '',
    },
    about: {
      type: String,
      trim: true,
      maxlength: [1500, 'About section is too long'],
      default: '',
    },
    avatar: {
      key: { type: String, default: '', select: false },
      mimeType: { type: String, default: '', select: false },
      updatedAt: { type: Date, default: null },
    },
    career: {
      type: careerSchema,
      default: () => ({}),
    },
    preferences: {
      type: preferencesSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        ret.avatarUrl = buildAvatarUrl(ret.avatar);
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        delete ret.tokenVersion;
        delete ret.avatar;
        return ret;
      },
    },
  },
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) {
    return;
  }

  this.password = await bcrypt.hash(this.password, BCRYPT_SALT_ROUNDS);
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    phone: this.phone || '',
    location: this.location || '',
    headline: this.headline || '',
    about: this.about || '',
    avatarUrl: buildAvatarUrl(this.avatar),
    career: {
      currentRole: this.career?.currentRole || '',
      targetRole: this.career?.targetRole || '',
      experienceLevel: this.career?.experienceLevel || '',
      skills: Array.isArray(this.career?.skills) ? this.career.skills : [],
      preferredLocation: this.career?.preferredLocation || '',
      expectedSalary: this.career?.expectedSalary || '',
      linkedinUrl: this.career?.linkedinUrl || '',
      githubUrl: this.career?.githubUrl || '',
      portfolioUrl: this.career?.portfolioUrl || '',
    },
    preferences: {
      emailNotifications: this.preferences?.emailNotifications ?? true,
      interviewReminders: this.preferences?.interviewReminders ?? true,
      followUpReminders: this.preferences?.followUpReminders ?? true,
      theme: this.preferences?.theme || 'light',
    },
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const User = mongoose.model('User', userSchema);
