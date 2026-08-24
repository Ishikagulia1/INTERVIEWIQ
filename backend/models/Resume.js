import mongoose from 'mongoose';

const { Schema } = mongoose;

const resumeSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    filePublicId: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    rawText: {
      type: String,
      default: '',
    },
    parsedData: {
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      skills: [{ type: String }],
      projects: [
        {
          title: { type: String },
          description: { type: String },
          technologies: [{ type: String }],
        },
      ],
      experience: [
        {
          company: { type: String },
          role: { type: String },
          duration: { type: String },
          description: { type: String },
        },
      ],
      education: [
        {
          institution: { type: String },
          degree: { type: String },
          duration: { type: String },
        },
      ],
      certifications: [{ type: String }],
    },
    atsScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    missingSkills: [{ type: String }],
    suggestions: [
      {
        category: { type: String },
        suggestion: { type: String },
        priority: {
          type: String,
          enum: ['High', 'Medium', 'Low'],
          default: 'Medium',
        },
      },
    ],
    targetRole: {
      type: String,
      default: '',
    },
    version: {
      type: Number,
      default: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

resumeSchema.index({ user: 1, createdAt: -1 });

const Resume = mongoose.model('Resume', resumeSchema);

export default Resume;
