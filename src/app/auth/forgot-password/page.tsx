import { Metadata } from 'next';
import ForgotPasswordForm from './forgot-password-form';

export const metadata: Metadata = {
  title: 'Authentication | Forgot Password',
  description: 'Reset your password for your account.'
};

export default function Page() {
  return <ForgotPasswordForm />;
}
