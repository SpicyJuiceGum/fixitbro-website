import { getFunctions, httpsCallable } from 'firebase/functions';

interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export const sendEmail = async (emailOptions: EmailOptions) => {
  try {
    const functions = getFunctions();
    const sendEmailFunction = httpsCallable(functions, 'sendEmailNotification');
    await sendEmailFunction(emailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};
