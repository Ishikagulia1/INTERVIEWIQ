import mongoose from 'mongoose';

const { Schema } = mongoose;

const analyticsSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: () => new Date(new Date().setHours(0, 0, 0, 0)),
    },
    interviewsCompleted: {
      type: Number,
      default: 0,
    },
    questionsAttempted: {
      type: Number,
      default: 0,
    },
    questionsSkipped: {
      type: Number,
      default: 0,
    },
    totalPracticeSeconds: {
      type: Number,
      default: 0,
    },
    averageOverallScore: {
      type: Number,
      default: 0,
    },
    topicScores: [
      {
        topic: { type: String, required: true },
        score: { type: Number, default: 0 },
        attempts: { type: Number, default: 0 },
      },
    ],
    companyScores: [
      {
        company: { type: Schema.Types.ObjectId, ref: 'Company' },
        score: { type: Number, default: 0 },
        attempts: { type: Number, default: 0 },
      },
    ],
    xpEarned: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

analyticsSchema.index({ user: 1, date: -1 }, { unique: true });

const Analytics = mongoose.model('Analytics', analyticsSchema);

export default Analytics;
