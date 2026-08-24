import mongoose from 'mongoose';

const { Schema } = mongoose;

const badgeSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    icon: {
      type: String,
      required: true,
      default: 'award',
    },
    category: {
      type: String,
      enum: ['Streak', 'Interviews', 'Score', 'Resume', 'Company', 'Special'],
      required: true,
    },
    criteria: {
      type: {
        type: String,
        enum: [
          'streak_days',
          'interviews_completed',
          'average_score',
          'questions_attempted',
          'ats_score',
          'company_interviews',
          'manual',
        ],
        required: true,
      },
      threshold: { type: Number, default: 0 },
    },
    xpReward: {
      type: Number,
      default: 50,
    },
    rarity: {
      type: String,
      enum: ['Common', 'Rare', 'Epic', 'Legendary'],
      default: 'Common',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Badge = mongoose.model('Badge', badgeSchema);

export default Badge;
