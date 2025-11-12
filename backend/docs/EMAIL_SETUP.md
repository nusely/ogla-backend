# Email Configuration Guide

## Setting Up Email for Password Reset & Verification

The backend uses Nodemailer to send verification and password reset emails. Here's how to configure it:

### Option 1: Gmail (Recommended for Development)

1. **Enable 2-Step Verification** on your Gmail account
2. **Generate an App Password**:
   - Go to Google Account → Security → 2-Step Verification
   - Scroll down to "App passwords"
   - Generate a new app password for "Mail"
   - Copy the 16-character password

3. **Update `.env` file**:
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-16-char-app-password
   EMAIL_FROM=noreply@oglasheabutter.com
   ```

### Option 2: Other SMTP Providers

#### SendGrid
```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASS=your-sendgrid-api-key
EMAIL_FROM=noreply@oglasheabutter.com
```

#### Mailgun
```env
EMAIL_HOST=smtp.mailgun.org
EMAIL_PORT=587
EMAIL_USER=your-mailgun-username
EMAIL_PASS=your-mailgun-password
EMAIL_FROM=noreply@oglasheabutter.com
```

#### Outlook/Office 365
```env
EMAIL_HOST=smtp.office365.com
EMAIL_PORT=587
EMAIL_USER=your-email@outlook.com
EMAIL_PASS=your-password
EMAIL_FROM=noreply@oglasheabutter.com
```

### Option 3: Development (No Email Sending)

For development, you can skip email configuration. The backend will:
- Still create users and tokens
- Log email errors but won't fail registration
- You can manually verify users in the database

To manually verify a user:
```sql
UPDATE users SET is_verified = true WHERE email = 'user@example.com';
```

## Testing Email

### Test Email Sending

Create a test script `backend/scripts/testEmail.js`:

```javascript
require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const { sendVerificationEmail } = require('../utils/email');

(async () => {
  try {
    const testToken = 'test-token-123';
    await sendVerificationEmail('your-email@example.com', testToken);
    console.log('✅ Test email sent successfully!');
  } catch (error) {
    console.error('❌ Email test failed:', error);
  }
})();
```

Run: `node scripts/testEmail.js`

## Troubleshooting

### "Invalid login" error
- Check that `EMAIL_USER` and `EMAIL_PASS` are correct
- For Gmail, make sure you're using an App Password, not your regular password
- Ensure 2-Step Verification is enabled

### "Connection timeout" error
- Check firewall settings
- Verify `EMAIL_HOST` and `EMAIL_PORT` are correct
- Try port 465 with `secure: true` for SSL

### Emails going to spam
- Set up SPF, DKIM, and DMARC records for your domain
- Use a professional email service (SendGrid, Mailgun) for production
- Ensure `EMAIL_FROM` matches your domain

## Production Recommendations

1. **Use a professional email service** (SendGrid, Mailgun, AWS SES)
2. **Set up proper DNS records** (SPF, DKIM, DMARC)
3. **Use environment-specific email templates**
4. **Monitor email delivery rates**
5. **Set up email bounce handling**

