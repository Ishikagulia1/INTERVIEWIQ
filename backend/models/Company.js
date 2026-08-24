import mongoose from 'mongoose';

const { Schema } = mongoose;

const interviewRoundSchema = new Schema(
  {
    roundNumber: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    duration: { type: String, default: '45-60 mins' },
    type: {
      type: String,
      enum: ['online-assessment', 'technical', 'hr', 'managerial', 'system-design', 'group-discussion'],
      required: true,
    },
  },
  { _id: false }
);

const companySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    logo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    description: {
      type: String,
      required: true,
    },
    industry: {
      type: String,
      default: 'Technology',
    },
    website: {
      type: String,
      default: '',
    },
    headquarters: {
      type: String,
      default: '',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Very Hard'],
      default: 'Medium',
    },
    hiringProcess: {
      overview: { type: String, default: '' },
      rounds: [interviewRoundSchema],
      averageProcessDuration: { type: String, default: '2-4 weeks' },
    },
    frequentlyAskedTopics: [
      {
        topic: { type: String, required: true },
        weight: { type: Number, min: 1, max: 5, default: 3 },
      },
    ],
    recommendedPreparation: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        resourceUrl: { type: String, default: '' },
      },
    ],
    tags: [{ type: String }],
    popularityScore: {
      type: Number,
      default: 0,
    },
    totalMockInterviews: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

companySchema.index({ slug: 1 });
companySchema.index({ name: 'text', description: 'text', tags: 'text' });
companySchema.index({ popularityScore: -1 });

const Company = mongoose.model('Company', companySchema);

export default Company;
