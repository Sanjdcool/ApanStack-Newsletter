import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

interface SendEmailParams {
  to: string | string[]
  subject: string
  html: string
  from?: string
  replyTo?: string
}

export async function sendEmail({ 
  to, 
  subject, 
  html, 
  from = process.env.FROM_EMAIL || 'onboarding@resend.dev',
  replyTo 
}: SendEmailParams) {
  try {
    const data = await resend.emails.send({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      replyTo,
    })
    
    return { success: true, data }
  } catch (error) {
    console.error('[Email] Sending failed:', error)
    
    // Extract more useful error info from Resend errors
    let errorMessage = 'Unknown error';
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'object' && error !== null) {
      errorMessage = JSON.stringify(error);
    }
    
    return { success: false, error: errorMessage }
  }
}

export async function sendBulkEmails(emails: SendEmailParams[]) {
  const results = await Promise.allSettled(
    emails.map(email => sendEmail(email))
  )
  
  return results
}

// Email Templates
export function getWelcomeEmailTemplate(subscriberName: string, publicationName: string) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #0066ff;">Welcome to ${publicationName}!</h1>
        <p>Hi ${subscriberName},</p>
        <p>Thank you for subscribing to ${publicationName}. We're excited to have you as part of our community!</p>
        <p>You'll receive our latest updates, insights, and exclusive content directly in your inbox.</p>
        <p style="margin-top: 30px;">Best regards,<br>The ${publicationName} Team</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="font-size: 12px; color: #999;">
          If you no longer wish to receive these emails, you can <a href="{{unsubscribe_url}}" style="color: #0066ff;">unsubscribe</a>.
        </p>
      </body>
    </html>
  `
}

export function getPostNotificationTemplate(
  title: string, 
  excerpt: string, 
  postUrl: string,
  publicationName: string
) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #0066ff;">${title}</h1>
        <p style="font-size: 16px; color: #666;">${excerpt}</p>
        <a href="${postUrl}" style="display: inline-block; margin: 20px 0; padding: 12px 24px; background-color: #0066ff; color: white; text-decoration: none; border-radius: 5px;">Read More</a>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="font-size: 12px; color: #999;">
          You're receiving this because you subscribed to ${publicationName}. 
          <a href="{{unsubscribe_url}}" style="color: #0066ff;">Unsubscribe</a>
        </p>
      </body>
    </html>
  `
}

