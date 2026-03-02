import { Resend } from 'resend';

// Directly use the API key
const RESEND_API_KEY = "re_BRvrz7Mh_8MbW9LRVV7xr7HLa9WfpuA4e";

async function testEmail() {
  console.log('Testing Resend email configuration...\n');
  
  const resend = new Resend(RESEND_API_KEY);
  
  try {
    const result = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: 'delivered@resend.dev',
      subject: 'Test Email - Newsletter Platform ✅',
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

    console.log('✅ Email sent successfully!');
    console.log('Email ID:', result.data?.id);
    console.log('\n✨ Your email configuration is working perfectly!');
    console.log('\nYou can now:');
    console.log('  • Send welcome emails to new subscribers');
    console.log('  • Send newsletter posts to your audience');
    console.log('  • Send bulk emails');
    
  } catch (error: any) {
    console.error('❌ Email sending failed:');
    console.error(error.message);
    console.log('\nTroubleshooting:');
    console.log('  • Check if API key is valid');
    console.log('  • Make sure you have internet connection');
    console.log('  • Visit https://resend.com/docs for help');
  }
}

testEmail();

