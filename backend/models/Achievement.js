import mongoose from 'mongoose';

const { Schema } = mongoose;

const achievementSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    badge: {
      type: Schema.Types.ObjectId,
      ref: 'Badge',
      required: true,
    },
    unlockedAt: {
      type: Date,
      default: Date.now,
    },
    context: {
      type: String,
      default: '',
    },
    seen: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

achievementSchema.index({ user: 1, badge: 1 }, { unique: true });
achievementSchema.index({ user: 1, unlockedAt: -1 });

const Achievement = mongoose.model('Achievement', achievementSchema);

export default Achievement;
