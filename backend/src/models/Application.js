import mongoose from 'mongoose';
import { APPLICATION_STATUSES, JOB_TYPES } from '../constants/applicationStatus.js';

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [160, 'Company name is too long'],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [160, 'Job title is too long'],
    },
    jobDescription: {
      type: String,
      default: '',
      trim: true,
      maxlength: [10000, 'Job description is too long'],
    },
    jobLocation: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
      maxlength: [160, 'Job location is too long'],
    },
    jobType: {
      type: String,
      enum: JOB_TYPES,
      required: true,
      default: 'Remote',
    },
    jobUrl: {
      type: String,
      required: [true, 'Job application URL is required'],
      trim: true,
      maxlength: [2048, 'Job application URL is too long'],
    },
    salaryRange: {
      type: String,
      default: '',
      trim: true,
      maxlength: [120, 'Salary range is too long'],
    },
    applicationDate: {
      type: Date,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
      default: 'Saved',
      index: true,
    },
    recruiterName: {
      type: String,
      default: '',
      trim: true,
      maxlength: [120, 'Recruiter name is too long'],
    },
    recruiterEmail: {
      type: String,
      default: '',
      lowercase: true,
      trim: true,
      maxlength: [254, 'Recruiter email is too long'],
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    interviewMeetingLink: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2048, 'Interview meeting link is too long'],
    },
    interviewNotes: {
      type: String,
      default: '',
      trim: true,
      maxlength: [5000, 'Interview notes are too long'],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: [5000, 'Notes are too long'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        ret.userId = ret.userId.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

applicationSchema.index({ userId: 1, status: 1, applicationDate: -1 });
applicationSchema.index({ userId: 1, applicationDate: -1 });
applicationSchema.index({ userId: 1, interviewDate: 1 });

applicationSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    userId: this.userId.toString(),
    companyName: this.companyName,
    jobTitle: this.jobTitle,
    jobDescription: this.jobDescription,
    jobLocation: this.jobLocation,
    jobType: this.jobType,
    jobUrl: this.jobUrl,
    salaryRange: this.salaryRange,
    applicationDate: this.applicationDate,
    status: this.status,
    recruiterName: this.recruiterName,
    recruiterEmail: this.recruiterEmail,
    interviewDate: this.interviewDate,
    interviewMeetingLink: this.interviewMeetingLink,
    interviewNotes: this.interviewNotes,
    notes: this.notes,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const Application = mongoose.model('Application', applicationSchema);
