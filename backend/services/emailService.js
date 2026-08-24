import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import logger from '../utils/logger.js';

let transporter;

const getTransporter = () => {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure: Number(env.SMTP_PORT) === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  return transporter;
};

const wrapTemplate = (title, bodyHtml) => `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#f4f4f7;font-family:Segoe UI, Arial, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f7;padding:32px 0;">
      <tr>
        <td align="center">
          <table width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,0.06);">
            <tr>
              <td style="background:#4f46e5;padding:24px 32px;">
                <h1 style="color:#ffffff;font-size:20px;margin:0;">InterviewIQ</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h2 style="color:#111827;font-size:18px;margin-top:0;">${title}</h2>
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px;background:#f9fafb;">
                <p style="color:#9ca3af;font-size:12px;margin:0;">© ${new Date().getFullYear()} InterviewIQ. All rights reserved.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

export const sendEmail = async ({ to, subject, html }) => {
  try {
    if (!env.SMTP_USER || !env.SMTP_PASS) {
      logger.warn(`Email not sent (SMTP not configured). Would have sent "${subject}" to ${to}`);
      return { skipped: true };
    }

    const mailTransporter = getTransporter();
    const info = await mailTransporter.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    logger.info(`Email sent: ${info.messageId} to ${to}`);
    return info;
  } catch (error) {
    logger.error(`Failed to send email to ${to}: ${error.message}`);
    throw error;
  }
};

export const sendVerificationEmail = async (to, name, verifyUrl) =>
  sendEmail({
    to,
    subject: 'Verify your InterviewIQ account',
    html: wrapTemplate(
      `Welcome, ${name}!`,
      `<p style="color:#4b5563;font-size:14px;line-height:1.6;">Thanks for signing up for InterviewIQ. Please verify your email address to activate your account.</p>
       <a href="${verifyUrl}" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px;font-size:14px;font-weight:600;">Verify Email</a>
       <p style="color:#9ca3af;font-size:12px;margin-top:24px;">This link expires in 24 hours. If you did not create this account, you can safely ignore this email.</p>`
    ),
  });

export const sendPasswordResetEmail = async (to, name, resetUrl) =>
  sendEmail({
    to,
    subject: 'Reset your InterviewIQ password',
    html: wrapTemplate(
      `Hi ${name},`,
      `<p style="color:#4b5563;font-size:14px;line-height:1.6;">We received a request to reset your password. Click the button below to choose a new one.</p>
       <a href="${resetUrl}" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px;font-size:14px;font-weight:600;">Reset Password</a>
       <p style="color:#9ca3af;font-size:12px;margin-top:24px;">This link expires in 15 minutes. If you did not request this, you can safely ignore this email — your password will remain unchanged.</p>`
    ),
  });

export default sendEmail;
