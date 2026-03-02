import { config } from 'dotenv';
import { join } from 'path';

// Load environment variables
config({ path: join(__dirname, '..', '.env') });

import { sendEmail } from '../lib/email';

async function testEmail() {
  console.log('Testing Resend email configuration...\n');
  
  const result = await sendEmail({
    to: 'delivered@resend.dev', // Resend's test email
    subject: 'Test Email - Newsletter Platform',
    html: `
      <h1>🎉 Email Setup Successful!</h1>
      <p>Your Resend email configuration is working correctly.</p>
      <p>This test was sent from your Newsletter Platform.</p>
      <hr>
      <p style="color: #666; font-size: 12px;">
        Sent at: ${new Date().toLocaleString()}
      </p>
    `,
  });

  if (result.success) {
    console.log('✅ Email sent successfully!');
    console.log('Email ID:', result.data);
    console.log('\n✨ Your email configuration is working perfectly!');
  } else {
    console.error('❌ Email sending failed:');
    console.error(result.error);
  }
}

testEmail().catch(console.error);

