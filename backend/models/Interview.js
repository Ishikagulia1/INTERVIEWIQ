import mongoose from 'mongoose';

const { Schema } = mongoose;

const responseSchema = new Schema(
  {
    question: {
      type: Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    questionText: {
      type: String,
      required: true,
    },
    transcript: {
      type: String,
      default: '',
    },
    audioUrl: {
      type: String,
      default: '',
    },
    durationSeconds: {
      type: Number,
      default: 0,
    },
    wasSkipped: {
      type: Boolean,
      default: false,
    },
    evaluation: {
      communicationScore: { type: Number, min: 0, max: 10, default: 0 },
      technicalScore: { type: Number, min: 0, max: 10, default: 0 },
      grammarScore: { type: Number, min: 0, max: 10, default: 0 },
      confidenceScore: { type: Number, min: 0, max: 10, default: 0 },
      professionalismScore: { type: Number, min: 0, max: 10, default: 0 },
      starMethodScore: { type: Number, min: 0, max: 10, default: 0 },
      overallRating: { type: Number, min: 0, max: 10, default: 0 },
      strengths: [{ type: String }],
      improvements: [{ type: String }],
      aiSuggestions: { type: String, default: '' },
      followUpQuestions: [{ type: String }],
    },
  },
  { _id: true, timestamps: true }
);

const interviewSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['HR', 'Technical', 'Company-Specific', 'Mixed'],
      required: true,
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
    },
    title: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['in-progress', 'completed', 'abandoned'],
      default: 'in-progress',
    },
    totalQuestions: {
      type: Number,
      default: 0,
    },
    questionsAttempted: {
      type: Number,
      default: 0,
    },
    responses: [responseSchema],
    summary: {
      averageCommunicationScore: { type: Number, default: 0 },
      averageTechnicalScore: { type: Number, default: 0 },
      averageGrammarScore: { type: Number, default: 0 },
      averageConfidenceScore: { type: Number, default: 0 },
      averageProfessionalismScore: { type: Number, default: 0 },
      averageStarMethodScore: { type: Number, default: 0 },
      overallScore: { type: Number, default: 0 },
      weakTopics: [{ type: String }],
      strongTopics: [{ type: String }],
      overallFeedback: { type: String, default: '' },
    },
    durationSeconds: {
      type: Number,
      default: 0,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

interviewSchema.index({ user: 1, createdAt: -1 });
interviewSchema.index({ company: 1 });
interviewSchema.index({ status: 1 });

const Interview = mongoose.model('Interview', interviewSchema);

export default Interview;
