import crypto from "crypto";

/**
 * Generate a verification token for email confirmation
 */
export function generateVerificationToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Generate email verification template
 */
export function getVerificationEmailTemplate(
  verificationUrl: string,
  publicationName: string
): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .button { 
            display: inline-block; 
            padding: 12px 24px; 
            background-color: #0066ff; 
            color: white; 
            text-decoration: none; 
            border-radius: 6px; 
            margin: 20px 0;
          }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Verify your email address</h1>
          <p>Thank you for subscribing to ${publicationName}!</p>
          <p>Please click the button below to verify your email address and complete your subscription:</p>
          <a href="${verificationUrl}" class="button">Verify Email Address</a>
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #0066ff;">${verificationUrl}</p>
          <div class="footer">
            <p>If you didn't subscribe to this newsletter, you can safely ignore this email.</p>
            <p>This verification link will expire in 24 hours.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

/**
 * Generate confirmed subscription template
 */
export function getConfirmedSubscriptionTemplate(publicationName: string): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .success { background-color: #10b981; color: white; padding: 15px; border-radius: 6px; text-align: center; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="success">
            <h1 style="margin: 0;">✓ Subscription Confirmed!</h1>
          </div>
          <p>Welcome to ${publicationName}! 🎉</p>
          <p>Your email has been verified and you're now officially subscribed.</p>
          <p>You'll receive our latest updates, articles, and insights directly in your inbox.</p>
          <p>If you have any questions or feedback, feel free to reply to this email.</p>
          <div class="footer">
            <p>Thank you for joining our community!</p>
            <p>Best regards,<br>The ${publicationName} Team</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

