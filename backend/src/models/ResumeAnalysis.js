import mongoose from 'mongoose';

export const ATS_DISCLAIMER =
  'This ATS score is an AI-generated estimate based on the provided resume text—not a score from an actual Applicant Tracking System. It does not guarantee interviews or job selection.';

const sectionFeedbackSchema = new mongoose.Schema(
  {
    section: { type: String, required: true, trim: true, maxlength: 100 },
    status: {
      type: String,
      enum: ['Strong', 'Needs Improvement', 'Missing'],
      required: true,
    },
    feedback: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { _id: false },
);

const resumeAnalysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    originalFileName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    targetJobRole: {
      type: String,
      default: '',
      trim: true,
      maxlength: 160,
    },
    atsScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    sectionFeedback: { type: [sectionFeedbackSchema], default: [] },
    recommendations: { type: [String], default: [] },
    keywordSuggestions: { type: [String], default: [] },
    disclaimer: {
      type: String,
      default: ATS_DISCLAIMER,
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

resumeAnalysisSchema.index({ userId: 1, createdAt: -1 });

resumeAnalysisSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    userId: this.userId.toString(),
    originalFileName: this.originalFileName,
    targetJobRole: this.targetJobRole,
    atsScore: this.atsScore,
    summary: this.summary,
    strengths: this.strengths,
    weaknesses: this.weaknesses,
    skills: this.skills,
    missingSkills: this.missingSkills,
    sectionFeedback: this.sectionFeedback,
    recommendations: this.recommendations,
    keywordSuggestions: this.keywordSuggestions,
    disclaimer: this.disclaimer || ATS_DISCLAIMER,
    createdAt: this.createdAt,
  };
};

export const ResumeAnalysis = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
