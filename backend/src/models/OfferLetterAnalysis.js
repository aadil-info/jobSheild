import mongoose from 'mongoose';

export const OFFER_DISCLAIMER =
  'This is a preliminary AI-generated risk assessment based solely on the uploaded document text and optional details provided. A professional-looking document does not prove authenticity, and automated signals do not prove fraud. Always verify companies, domains, and recruiters through independent official channels.';

const extractedDetailsSchema = new mongoose.Schema(
  {
    companyName: { type: String, default: '', trim: true, maxlength: 200 },
    candidateName: { type: String, default: '', trim: true, maxlength: 200 },
    designation: { type: String, default: '', trim: true, maxlength: 200 },
    salary: { type: String, default: '', trim: true, maxlength: 200 },
    joiningDate: { type: String, default: '', trim: true, maxlength: 120 },
  },
  { _id: false },
);

const offerLetterAnalysisSchema = new mongoose.Schema(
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
    companyWebsite: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2048,
    },
    recruiterEmail: {
      type: String,
      default: '',
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    riskLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      required: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    extractedDetails: {
      type: extractedDetailsSchema,
      default: () => ({}),
    },
    redFlags: { type: [String], default: [] },
    positiveSignals: { type: [String], default: [] },
    suspiciousClauses: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
    disclaimer: {
      type: String,
      default: OFFER_DISCLAIMER,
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

offerLetterAnalysisSchema.index({ userId: 1, createdAt: -1 });
offerLetterAnalysisSchema.index({ userId: 1, riskLevel: 1, createdAt: -1 });

offerLetterAnalysisSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    userId: this.userId.toString(),
    originalFileName: this.originalFileName,
    companyWebsite: this.companyWebsite,
    recruiterEmail: this.recruiterEmail,
    riskScore: this.riskScore,
    riskLevel: this.riskLevel,
    summary: this.summary,
    extractedDetails: {
      companyName: this.extractedDetails?.companyName || '',
      candidateName: this.extractedDetails?.candidateName || '',
      designation: this.extractedDetails?.designation || '',
      salary: this.extractedDetails?.salary || '',
      joiningDate: this.extractedDetails?.joiningDate || '',
    },
    redFlags: this.redFlags,
    positiveSignals: this.positiveSignals,
    suspiciousClauses: this.suspiciousClauses,
    recommendations: this.recommendations,
    disclaimer: this.disclaimer || OFFER_DISCLAIMER,
    createdAt: this.createdAt,
  };
};

export const OfferLetterAnalysis = mongoose.model(
  'OfferLetterAnalysis',
  offerLetterAnalysisSchema,
);
