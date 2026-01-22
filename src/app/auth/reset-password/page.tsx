import { Metadata } from 'next';
import ResetPasswordForm from './reset-password-form';

export const metadata: Metadata = {
  title: 'Authentication | Reset Password',
  description: 'Set a new password for your account.'
};

interface PageProps {
  searchParams: Promise<{
    token?: string;
  }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={token} />;
}
