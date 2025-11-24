import sgMail from '@sendgrid/mail';

// Configure SendGrid
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
const SENDER_EMAIL = 'adarshkeste.job2025@gmail.com';

if (!SENDGRID_API_KEY) {
  throw new Error('SENDGRID_API_KEY environment variable is not set');
}

sgMail.setApiKey(SENDGRID_API_KEY);

export interface EmailData {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export const sendEmail = async (emailData: EmailData) => {
  const msg = {
    to: emailData.to,
    from: {
      email: SENDER_EMAIL,
      name: 'CodeArena'
    },
    subject: emailData.subject,
    text: emailData.text,
    html: emailData.html || emailData.text,
    headers: {
      'X-Entity-Ref-ID': `codearena-${Date.now()}`,
      'Precedence': 'business'
    }
  };

  try {
    console.log('Sending email to:', emailData.to);
    const response = await sgMail.send(msg);
    console.log('Email sent successfully');
    return { 
      success: true, 
      message: 'Email sent successfully'
    };
  } catch (error: any) {
    console.error('Error sending email:', error.message);
    return {
      success: false,
      message: 'Failed to send email',
      error: error.message
    };
  }
};