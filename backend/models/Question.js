import mongoose from 'mongoose';

const { Schema } = mongoose;

const questionSchema = new Schema(
  {
    text: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['HR', 'Technical', 'Company-Specific', 'Behavioral', 'System-Design', 'Coding', 'Daily-Challenge'],
      required: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
    },
    idealAnswerPoints: [{ type: String }],
    followUpQuestions: [{ type: String }],
    tags: [{ type: String }],
    expectedDurationSeconds: {
      type: Number,
      default: 120,
    },
    usageCount: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    isDailyChallenge: {
      type: Boolean,
      default: false,
    },
    dailyChallengeDate: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

questionSchema.index({ category: 1, topic: 1, difficulty: 1 });
questionSchema.index({ company: 1 });
questionSchema.index({ isDailyChallenge: 1, dailyChallengeDate: 1 });
questionSchema.index({ text: 'text', topic: 'text', tags: 'text' });

const Question = mongoose.model('Question', questionSchema);

export default Question;
