import mongoose from 'mongoose';

export const RISK_LEVELS = ['Low', 'Medium', 'High'];

export const PRELIMINARY_DISCLAIMER =
  'This is a preliminary AI-generated risk assessment based solely on the information provided. It does not definitively prove a job is fraudulent or legitimate. Always verify companies, official domains, and recruiters independently.';

const jobScanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [160, 'Job title is too long'],
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [160, 'Company name is too long'],
    },
    jobDescription: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: [12000, 'Job description is too long'],
    },
    jobUrl: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2048, 'Job URL is too long'],
    },
    recruiterEmail: {
      type: String,
      default: '',
      lowercase: true,
      trim: true,
      maxlength: [254, 'Recruiter email is too long'],
    },
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    riskLevel: {
      type: String,
      enum: RISK_LEVELS,
      required: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: [2000, 'Summary is too long'],
    },
    redFlags: {
      type: [String],
      default: [],
    },
    positiveSignals: {
      type: [String],
      default: [],
    },
    recommendations: {
      type: [String],
      default: [],
    },
    disclaimer: {
      type: String,
      default: PRELIMINARY_DISCLAIMER,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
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

jobScanSchema.index({ userId: 1, createdAt: -1 });
jobScanSchema.index({ userId: 1, riskLevel: 1, createdAt: -1 });

jobScanSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    userId: this.userId.toString(),
    jobTitle: this.jobTitle,
    companyName: this.companyName,
    jobDescription: this.jobDescription,
    jobUrl: this.jobUrl,
    recruiterEmail: this.recruiterEmail,
    riskScore: this.riskScore,
    riskLevel: this.riskLevel,
    summary: this.summary,
    redFlags: this.redFlags,
    positiveSignals: this.positiveSignals,
    recommendations: this.recommendations,
    disclaimer: this.disclaimer || PRELIMINARY_DISCLAIMER,
    createdAt: this.createdAt,
  };
};

export const JobScan = mongoose.model('JobScan', jobScanSchema);
