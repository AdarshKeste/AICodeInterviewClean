import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const { to, subject, text, html } = await request.json();

    if (!to || !subject) {
      return NextResponse.json(
        { error: 'Missing required fields (to and subject are required)' },
        { status: 400 }
      );
    }

    const result = await sendEmail({
      to,
      subject,
      text: text || 'No content',
      html: html || text || 'No content'
    });

    if (!result.success) {
      console.error('Failed to send email:', result.error);
      return NextResponse.json(
        { 
          success: false,
          error: result.error || 'Failed to send email' 
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true,
      message: 'Email sent successfully' 
    });
    
  } catch (error: any) {
    console.error('API Route Error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Internal server error' 
      },
      { status: 500 }
    );
  }
}