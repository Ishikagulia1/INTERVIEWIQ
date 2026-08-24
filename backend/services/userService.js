import User from '../models/User.js';
import Resume from '../models/Resume.js';
import Interview from '../models/Interview.js';
import Notification from '../models/Notification.js';
import Achievement from '../models/Achievement.js';
import Analytics from '../models/Analytics.js';
import { deleteFromCloudinary } from '../config/cloudinary.js';

/**
 * Permanently deletes a user and every piece of data associated with
 * them (resumes + Cloudinary assets, interviews, notifications,
 * achievements, analytics, avatar). Used by both the self-service
 * account deletion flow and the admin user-management flow so the
 * cleanup logic lives in exactly one place.
 * @param {string} userId
 * @param {{avatar?: {publicId?: string}}} [userDoc] - pass the loaded
 *   user document when available to avoid an extra lookup for the avatar.
 */
export const cascadeDeleteUser = async (userId, userDoc = null) => {
  const user = userDoc || (await User.findById(userId).select('avatar'));

  const resumes = await Resume.find({ user: userId });
  await Promise.all(
    resumes.map((r) => (r.filePublicId ? deleteFromCloudinary(r.filePublicId, 'raw') : Promise.resolve()))
  );

  if (user?.avatar?.publicId) {
    await deleteFromCloudinary(user.avatar.publicId, 'image');
  }

  await Promise.all([
    Resume.deleteMany({ user: userId }),
    Interview.deleteMany({ user: userId }),
    Notification.deleteMany({ user: userId }),
    Achievement.deleteMany({ user: userId }),
    Analytics.deleteMany({ user: userId }),
  ]);

  await User.findByIdAndDelete(userId);
};

export default cascadeDeleteUser;
