const nodemailer = require('nodemailer');

// Validate email configuration
const validateEmailConfig = () => {
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('⚠️  Email configuration incomplete. Email sending will be disabled.');
    console.warn('   Set EMAIL_HOST, EMAIL_USER, and EMAIL_PASS in .env to enable emails.');
    return false;
  }
  return true;
};

// Create transporter with better connection options
const createTransporter = () => {
  if (!validateEmailConfig()) {
    return null;
  }

  const config = {
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: process.env.EMAIL_PORT === '465', // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS.trim() // Remove any whitespace
    },
    // Connection timeout
    connectionTimeout: 10000, // 10 seconds
    greetingTimeout: 10000,
    socketTimeout: 10000,
    // Retry options
    pool: true,
    maxConnections: 1,
    maxMessages: 3,
    // Debug (set to true for verbose logging)
    debug: process.env.NODE_ENV === 'development',
    logger: process.env.NODE_ENV === 'development'
  };

  // For Gmail, add specific options
  if (process.env.EMAIL_HOST === 'smtp.gmail.com') {
    config.service = 'gmail';
    // Gmail requires STARTTLS
    config.requireTLS = true;
  }

  return nodemailer.createTransport(config);
};

const transporter = createTransporter();

// Verify transporter connection
if (transporter) {
  transporter.verify((error, success) => {
    if (error) {
      console.error('❌ Email transporter verification failed:', error.message);
      console.error('   Check your EMAIL_HOST, EMAIL_USER, and EMAIL_PASS in .env');
    } else {
      console.log('✅ Email transporter ready');
    }
  });
}

/**
 * Send email
 */
const sendEmail = async ({ to, subject, html, text }) => {
  if (!transporter) {
    console.warn('⚠️  Email sending skipped - email configuration not set');
    return { success: false, message: 'Email configuration not set' };
  }

  try {
    const fromAddress = process.env.EMAIL_FROM || `"Ogla Trading" <${process.env.EMAIL_USER}>`;
    
    const info = await transporter.sendMail({
      from: fromAddress,
      to,
      subject,
      html,
      text
    });

    console.log('✅ Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    
    // Provide helpful error messages
    if (error.code === 'EAUTH') {
      console.error('   Authentication failed. Check EMAIL_USER and EMAIL_PASS in .env');
      console.error('   For Gmail, make sure you\'re using an App Password, not your regular password');
    } else if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
      console.error('   Connection failed. Check EMAIL_HOST and EMAIL_PORT in .env');
      console.error('   Also check your firewall/network settings');
    } else if (error.message.includes('socket')) {
      console.error('   Socket error. This usually means:');
      console.error('   1. Wrong EMAIL_HOST or EMAIL_PORT');
      console.error('   2. Firewall blocking the connection');
      console.error('   3. For Gmail: Make sure "Less secure app access" is enabled OR use App Password');
    }
    
    throw error;
  }
};

/**
 * Send verification email
 */
const sendVerificationEmail = async (email, token) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          background-color: #f5f5f5;
        }
        .email-wrapper {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
        }
        .header {
          background: linear-gradient(135deg, #b5a033 0%, #857429 100%);
          padding: 30px 20px;
          text-align: center;
        }
        .header h1 {
          color: #ffffff;
          font-size: 24px;
          font-weight: 600;
          margin: 0;
        }
        .content {
          padding: 40px 30px;
        }
        .content h2 {
          color: #1a1a1a;
          font-size: 22px;
          margin-bottom: 20px;
          font-weight: 600;
        }
        .content p {
          color: #555;
          font-size: 16px;
          margin-bottom: 15px;
          line-height: 1.6;
        }
        .button-container {
          text-align: center;
          margin: 30px 0;
        }
        .button {
          display: inline-block;
          padding: 14px 32px;
          background: linear-gradient(135deg, #b5a033 0%, #857429 100%);
          color: #ffffff !important;
          text-decoration: none;
          border-radius: 6px;
          font-weight: 600;
          font-size: 16px;
          box-shadow: 0 4px 6px rgba(181, 160, 51, 0.3);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 12px rgba(181, 160, 51, 0.4);
        }
        .link-text {
          background-color: #f8f9fa;
          padding: 15px;
          border-radius: 6px;
          margin: 20px 0;
          word-break: break-all;
          font-size: 14px;
          color: #666;
          border-left: 3px solid #b5a033;
        }
        .footer {
          background-color: #f8f9fa;
          padding: 20px 30px;
          text-align: center;
          border-top: 1px solid #e0e0e0;
        }
        .footer p {
          color: #666;
          font-size: 12px;
          margin: 5px 0;
        }
        .expiry-notice {
          background-color: #fff3cd;
          border-left: 4px solid #ffc107;
          padding: 12px 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .expiry-notice p {
          color: #856404;
          font-size: 14px;
          margin: 0;
        }
      </style>
    </head>
    <body>
      <div class="email-wrapper">
        <div class="header">
          <h1>Ogla Shea Butter & General Trading</h1>
        </div>
        <div class="content">
          <h2>Verify Your Email Address</h2>
          <p>Thank you for registering with Ogla Shea Butter & General Trading!</p>
          <p>To complete your registration and activate your account, please verify your email address by clicking the button below:</p>
          
          <div class="button-container">
            <a href="${verificationUrl}" class="button">Verify Email Address</a>
          </div>
          
          <p>Or copy and paste this link into your browser:</p>
          <div class="link-text">${verificationUrl}</div>
          
          <div class="expiry-notice">
            <p><strong>⏰ Important:</strong> This verification link will expire in 24 hours.</p>
          </div>
          
          <p>If you didn't create an account with us, please ignore this email.</p>
        </div>
        <div class="footer">
          <p><strong>Ogla Shea Butter & General Trading</strong></p>
          <p>Lawra, Upper West Region, Ghana</p>
          <p>Email: oglatrade@gmail.com | Phone: +233 54 152 8841</p>
          <p style="margin-top: 15px; color: #999;">This is an automated email. Please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
Verify Your Email Address

Thank you for registering with Ogla Shea Butter & General Trading!

To complete your registration, please verify your email address by visiting:
${verificationUrl}

This link will expire in 24 hours.

If you didn't create an account, please ignore this email.

---
Ogla Shea Butter & General Trading
Lawra, Upper West Region, Ghana
Email: oglatrade@gmail.com | Phone: +233 54 152 8841
  `;

  return sendEmail({
    to: email,
    subject: 'Verify Your Email - Ogla Trading',
    html,
    text
  });
};

/**
 * Send password reset email
 */
const sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          background-color: #f5f5f5;
        }
        .email-wrapper {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
        }
        .header {
          background: linear-gradient(135deg, #b5a033 0%, #857429 100%);
          padding: 30px 20px;
          text-align: center;
        }
        .header h1 {
          color: #ffffff;
          font-size: 24px;
          font-weight: 600;
          margin: 0;
        }
        .content {
          padding: 40px 30px;
        }
        .content h2 {
          color: #1a1a1a;
          font-size: 22px;
          margin-bottom: 20px;
          font-weight: 600;
        }
        .content p {
          color: #555;
          font-size: 16px;
          margin-bottom: 15px;
          line-height: 1.6;
        }
        .button-container {
          text-align: center;
          margin: 30px 0;
        }
        .button {
          display: inline-block;
          padding: 14px 32px;
          background: linear-gradient(135deg, #b5a033 0%, #857429 100%);
          color: #ffffff !important;
          text-decoration: none;
          border-radius: 6px;
          font-weight: 600;
          font-size: 16px;
          box-shadow: 0 4px 6px rgba(181, 160, 51, 0.3);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 12px rgba(181, 160, 51, 0.4);
        }
        .link-text {
          background-color: #f8f9fa;
          padding: 15px;
          border-radius: 6px;
          margin: 20px 0;
          word-break: break-all;
          font-size: 14px;
          color: #666;
          border-left: 3px solid #b5a033;
        }
        .footer {
          background-color: #f8f9fa;
          padding: 20px 30px;
          text-align: center;
          border-top: 1px solid #e0e0e0;
        }
        .footer p {
          color: #666;
          font-size: 12px;
          margin: 5px 0;
        }
        .security-notice {
          background-color: #fff3cd;
          border-left: 4px solid #ffc107;
          padding: 12px 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .security-notice p {
          color: #856404;
          font-size: 14px;
          margin: 0;
        }
        .warning-box {
          background-color: #f8d7da;
          border-left: 4px solid #dc3545;
          padding: 12px 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .warning-box p {
          color: #721c24;
          font-size: 14px;
          margin: 0;
        }
      </style>
    </head>
    <body>
      <div class="email-wrapper">
        <div class="header">
          <h1>Ogla Shea Butter & General Trading</h1>
        </div>
        <div class="content">
          <h2>Reset Your Password</h2>
          <p>We received a request to reset the password for your Ogla Trading account.</p>
          <p>Click the button below to reset your password:</p>
          
          <div class="button-container">
            <a href="${resetUrl}" class="button">Reset Password</a>
          </div>
          
          <p>Or copy and paste this link into your browser:</p>
          <div class="link-text">${resetUrl}</div>
          
          <div class="security-notice">
            <p><strong>⏰ Important:</strong> This password reset link will expire in 1 hour.</p>
          </div>
          
          <div class="warning-box">
            <p><strong>🔒 Security Notice:</strong> If you didn't request a password reset, please ignore this email. Your password will remain unchanged.</p>
          </div>
          
          <p>For security reasons, never share this link with anyone.</p>
        </div>
        <div class="footer">
          <p><strong>Ogla Shea Butter & General Trading</strong></p>
          <p>Lawra, Upper West Region, Ghana</p>
          <p>Email: oglatrade@gmail.com | Phone: +233 54 152 8841</p>
          <p style="margin-top: 15px; color: #999;">This is an automated email. Please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
Reset Your Password

We received a request to reset the password for your Ogla Trading account.

To reset your password, please visit:
${resetUrl}

This link will expire in 1 hour.

If you didn't request a password reset, please ignore this email. Your password will remain unchanged.

For security reasons, never share this link with anyone.

---
Ogla Shea Butter & General Trading
Lawra, Upper West Region, Ghana
Email: oglatrade@gmail.com | Phone: +233 54 152 8841
  `;

  return sendEmail({
    to: email,
    subject: 'Reset Your Password - Ogla Trading',
    html,
    text
  });
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail
};

