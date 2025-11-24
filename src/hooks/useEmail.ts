import { useState } from 'react';

interface EmailState {
  loading: boolean;
  error: string | null;
  success: boolean;
}

export const useEmail = () => {
  const [state, setState] = useState<EmailState>({
    loading: false,
    error: null,
    success: false,
  });

  const sendAnswer = async (to: string, subject: string, text: string, html?: string) => {
    setState({ loading: true, error: null, success: false });
    
    try {
      console.log('📤 Sending email request:', { to, subject });

      const response = await fetch('/api/send-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ to, subject, text, html }),
      });

      const data = await response.json();
      console.log('📩 Email API response:', { status: response.status, data });

      if (!response.ok) {
        throw new Error(data.error || `Failed to send email: ${response.statusText}`);
      }

      setState({ loading: false, error: null, success: true });
      return { success: true };
    } catch (error: any) {
      console.error('❌ Email sending error:', error);
      const errorMessage = error.message || 'Failed to send email';
      setState({ loading: false, error: errorMessage, success: false });
      return { success: false, error: errorMessage };
    }
  };

  return { ...state, sendAnswer };
};
