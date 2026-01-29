/**
 * Email Service using ZeptoMail (Zoho)
 * API Endpoint: https://api.zeptomail.com/v1.1/email
 */

const ZEPTOMAIL_API_URL = 'https://api.zeptomail.com/v1.1/email';
const ZEPTOMAIL_API_KEY = 'wSsVR61w/Bf1XPt9njesI+1ung5QVAilExx5ilv07CT6GPuX9cdokkzNUAfyGPIdE2dsQTQbp7J6zhkE22AH3Nt7yFoDWSiF9mqRe1U4J3x17qnvhDzOWWpemxqAJYsOwgRonWVmEsgm+g==';
const FROM_EMAIL = 'noreply@validprofile.com';
const FROM_NAME = 'ValidProfile';

/**
 * Send OTP email to candidate
 * @param {string} email - Recipient email address
 * @param {string} name - Recipient name (optional, defaults to email)
 * @param {string} otp - 6-digit OTP code
 * @returns {Promise<Object>} API response
 */
export async function sendOTPEmail(email, name, otp) {
  const emailContent = `
    <p>Dear <strong>${name || email}</strong>,</p>
    <p>Thank you for registering with ValidProfile! Please use the following One-Time Password (OTP) to complete your registration:</p>
    <h2 style="color: #4CAF50; font-size: 32px; text-align: center; margin: 20px 0;">${otp}</h2>
    <p>This OTP is valid for 10 minutes. Please do not share this OTP with anyone.</p>
    <p>If you did not request this OTP, please ignore this email.</p>
    <p><strong>Best regards,</strong><br>ValidProfile Team</p>
  `;

  const payload = {
    from: {
      address: FROM_EMAIL,
      name: FROM_NAME
    },
    to: [
      {
        email_address: {
          address: email,
          name: name || email
        }
      }
    ],
    subject: 'Your One-Time Password (OTP) for Registration - ValidProfile',
    htmlbody: emailContent
  };

  try {
    const response = await fetch(ZEPTOMAIL_API_URL, {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'authorization': `Zoho-enczapikey ${ZEPTOMAIL_API_KEY}`,
        'cache-control': 'no-cache',
        'content-type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message || `Email API error: ${response.status}`);
    }

    return {
      success: true,
      message: 'OTP email sent successfully',
      data: responseData
    };
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw new Error(`Failed to send OTP email: ${error.message}`);
  }
}

/**
 * Send generic email
 * @param {string} email - Recipient email address
 * @param {string} name - Recipient name
 * @param {string} subject - Email subject
 * @param {string} htmlContent - HTML email content
 * @returns {Promise<Object>} API response
 */
export async function sendEmail(email, name, subject, htmlContent) {
  const payload = {
    from: {
      address: FROM_EMAIL,
      name: FROM_NAME
    },
    to: [
      {
        email_address: {
          address: email,
          name: name || email
        }
      }
    ],
    subject: subject,
    htmlbody: htmlContent
  };

  try {
    const response = await fetch(ZEPTOMAIL_API_URL, {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'authorization': `Zoho-enczapikey ${ZEPTOMAIL_API_KEY}`,
        'cache-control': 'no-cache',
        'content-type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message || `Email API error: ${response.status}`);
    }

    return {
      success: true,
      message: 'Email sent successfully',
      data: responseData
    };
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error(`Failed to send email: ${error.message}`);
  }
}

/**
 * Send password reset email
 * @param {string} email - Recipient email address
 * @param {string} name - Recipient name
 * @param {string} resetToken - Password reset token
 * @returns {Promise<Object>} API response
 */
export async function sendPasswordResetEmail(email, name, resetToken) {
  const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;

  const emailContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="margin: 0;">Password Reset Request</h1>
      </div>
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Hello <strong>${name}</strong>,</p>
        <p>We received a request to reset your password for your Super Admin Portal account.</p>
        <p>Click the button below to reset your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetLink}" style="display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
        </div>
        <p>Or copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #667eea;">${resetLink}</p>
        <p><strong>This link will expire in 1 hour.</strong></p>
        <p>If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
        <p>Best regards,<br>Super Admin Portal Team</p>
      </div>
      <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
        <p>This is an automated message, please do not reply to this email.</p>
      </div>
    </div>
  `;

  return sendEmail(email, name, 'Password Reset Request - Super Admin Portal', emailContent);
}

/**
 * Send password change confirmation email
 * @param {string} email - Recipient email address
 * @param {string} name - Recipient name
 * @returns {Promise<Object>} API response
 */
export async function sendPasswordChangeConfirmation(email, name) {
  const emailContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="margin: 0;">Password Changed Successfully</h1>
      </div>
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Hello <strong>${name}</strong>,</p>
        <p>This is a confirmation that your password has been successfully changed.</p>
        <p>If you did not make this change, please contact support immediately.</p>
        <p>Best regards,<br>Super Admin Portal Team</p>
      </div>
      <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
        <p>This is an automated message, please do not reply to this email.</p>
      </div>
    </div>
  `;

  return sendEmail(email, name, 'Password Changed Successfully - Super Admin Portal', emailContent);
}

