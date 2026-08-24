import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

/**
 * Verifies a Google ID token sent from the frontend (Google Identity Services)
 * and returns the decoded profile payload.
 * @param {string} idToken
 * @returns {Promise<{ googleId: string, email: string, name: string, picture: string, emailVerified: boolean }>}
 */
export const verifyGoogleToken = async (idToken) => {
  if (!env.GOOGLE_CLIENT_ID) {
    throw ApiError.internal('Google OAuth is not configured on the server.');
  }

  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email) {
      throw ApiError.unauthorized('Invalid Google token payload.');
    }

    return {
      googleId: payload.sub,
      email: payload.email.toLowerCase(),
      name: payload.name || payload.email.split('@')[0],
      picture: payload.picture || '',
      emailVerified: payload.email_verified || false,
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw ApiError.unauthorized('Failed to verify Google token.');
  }
};

export default verifyGoogleToken;
