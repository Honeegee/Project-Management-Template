'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { verifyResetToken, resetPasswordWithToken } from '@/lib/actions/users';
import {
  IconArrowLeft,
  IconCheck,
  IconX,
  IconKey,
  IconEye,
  IconEyeOff
} from '@tabler/icons-react';

interface ResetPasswordFormProps {
  token?: string;
}

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (!token) {
      setError('Invalid reset link. Please request a new password reset.');
      setVerifying(false);
      return;
    }

    const verifyToken = async () => {
      try {
        const result = await verifyResetToken(token);
        if (result.success) {
          setEmail(result.email || '');
          setError('');
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Invalid or expired reset token'
        );
      } finally {
        setVerifying(false);
      }
    };

    verifyToken();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      setError('Invalid reset token');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await resetPasswordWithToken({
        token,
        newPassword,
        confirmPassword
      });

      if (result.success) {
        setSuccess(true);
        // Redirect to sign in after 3 seconds
        setTimeout(() => {
          router.push('/auth/sign-in');
        }, 3000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = () => {
    if (newPassword.length === 0) return { score: 0, text: '' };
    if (newPassword.length < 6) return { score: 1, text: 'Too short' };

    let score = 1;
    if (newPassword.length >= 8) score++;
    if (/[A-Z]/.test(newPassword)) score++;
    if (/[0-9]/.test(newPassword)) score++;
    if (/[^A-Za-z0-9]/.test(newPassword)) score++;

    const texts = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    return { score, text: texts[score - 1] };
  };

  const strength = passwordStrength();

  return (
    <div className='relative h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0'>
      {/* Left side - Branding and visual section */}
      <div className='bg-muted relative hidden h-full flex-col p-10 text-white lg:flex dark:border-r'>
        {/* Background image */}
        <div
          className='absolute inset-0 bg-cover bg-center'
          style={{ backgroundImage: "url('/assets/backgroundLogo.jpg')" }}
        />

        {/* Dark overlay for text contrast */}
        <div className='absolute inset-0 bg-gradient-to-br from-slate-900/80 via-slate-900/70 to-blue-900/60' />

        {/* Tech-style grid overlay */}
        <div className='absolute inset-0 opacity-20'>
          <div
            className='absolute inset-0'
            style={{
              backgroundImage: `
                linear-gradient(rgba(212, 175, 55, 0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(212, 175, 55, 0.1) 1px, transparent 1px)
              `,
              backgroundSize: '50px 50px'
            }}
          />
        </div>

        {/* Logo and tagline */}
        <div className='relative z-20 flex flex-col items-start'>
          <div className='flex flex-col'>
            <div className='mb-2 flex items-center text-lg font-medium'>
              <img
                src='/assets/LionLokalLogo.png'
                alt='LionLokal Logo'
                className='mr-3 h-10 w-10'
              />
              <span className='text-2xl font-bold'>
                <span className='text-logo-gold'>Lion</span>
                <span className='text-white'> Lokal</span>
              </span>
            </div>
            <p className='ml-13 text-sm font-medium tracking-wide text-amber-100'>
              Empowering Local Projects, Globally Managed
            </p>
          </div>
        </div>

        {/* Center metallic logo */}
        <div className='relative z-20 flex flex-1 flex-col items-center justify-center'>
          <div className='flex flex-col items-center text-center'>
            <div className='relative'>
              <div className='absolute inset-2 scale-100 rounded-full bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-400 opacity-25 blur-xl' />
              <img
                src='/assets/LionLokalLogo.png'
                alt='LionLokal Logo'
                className='relative h-[26rem] w-[26rem] drop-shadow-2xl md:h-[30rem] md:w-[30rem]'
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Reset password form */}
      <div className='flex h-full items-center justify-center bg-slate-50 p-4 lg:p-8 dark:bg-slate-950'>
        <div className='flex w-full max-w-md flex-col items-center justify-center space-y-6'>
          {/* Back to sign in */}
          <Link
            href='/auth/sign-in'
            className={cn(
              buttonVariants({ variant: 'ghost' }),
              'absolute top-4 left-4 md:top-8 md:left-8'
            )}
          >
            <IconArrowLeft className='mr-2 h-4 w-4' />
            Back to Sign In
          </Link>

          {/* Form header */}
          <div className='flex flex-col space-y-2 text-center'>
            <h1 className='bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-3xl font-bold tracking-tight text-transparent dark:from-slate-100 dark:to-slate-300'>
              Set New Password
            </h1>
            <p className='text-muted-foreground text-sm'>
              {email
                ? `Setting new password for ${email}`
                : 'Enter your new password below'}
            </p>
          </div>

          {/* Verifying token */}
          {verifying && (
            <div className='w-full rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20'>
              <div className='flex items-center gap-3'>
                <div className='h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent dark:border-blue-400' />
                <p className='text-sm text-blue-700 dark:text-blue-400'>
                  Verifying reset link...
                </p>
              </div>
            </div>
          )}

          {/* Success message */}
          {success && (
            <div className='w-full rounded-lg bg-green-50 p-4 dark:bg-green-900/20'>
              <div className='flex items-center gap-3'>
                <div className='rounded-full bg-green-100 p-2 dark:bg-green-800'>
                  <IconCheck className='h-5 w-5 text-green-600 dark:text-green-400' />
                </div>
                <div className='flex-1'>
                  <h3 className='font-medium text-green-800 dark:text-green-300'>
                    Password Reset Successful!
                  </h3>
                  <p className='text-sm text-green-700 dark:text-green-400'>
                    Your password has been updated. Redirecting to sign in
                    page...
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error message */}
          {error && !verifying && !success && (
            <div className='w-full rounded-lg bg-red-50 p-4 dark:bg-red-900/20'>
              <div className='flex items-center gap-3'>
                <div className='rounded-full bg-red-100 p-2 dark:bg-red-800'>
                  <IconX className='h-5 w-5 text-red-600 dark:text-red-400' />
                </div>
                <div className='flex-1'>
                  <p className='text-sm text-red-700 dark:text-red-400'>
                    {error}
                  </p>
                  {error.includes('expired') || error.includes('Invalid') ? (
                    <p className='mt-2 text-xs text-red-600 dark:text-red-500'>
                      <Link
                        href='/auth/forgot-password'
                        className='font-medium underline hover:no-underline'
                      >
                        Request a new reset link
                      </Link>
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          )}

          {/* Reset password form */}
          {!verifying && !error && !success && token && (
            <form onSubmit={handleSubmit} className='w-full space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='newPassword'>New Password</Label>
                <div className='relative'>
                  <IconKey className='text-muted-foreground absolute top-3 left-3 h-4 w-4' />
                  <Input
                    id='newPassword'
                    type={showPassword ? 'text' : 'password'}
                    placeholder='Enter new password'
                    className='pr-10 pl-10'
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword(!showPassword)}
                    className='text-muted-foreground hover:text-foreground absolute top-3 right-3'
                  >
                    {showPassword ? (
                      <IconEyeOff className='h-4 w-4' />
                    ) : (
                      <IconEye className='h-4 w-4' />
                    )}
                  </button>
                </div>

                {/* Password strength indicator */}
                {newPassword && (
                  <div className='space-y-1'>
                    <div className='flex h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800'>
                      <div
                        className={`h-full transition-all duration-300 ${
                          strength.score >= 4
                            ? 'bg-green-500'
                            : strength.score >= 3
                              ? 'bg-blue-500'
                              : strength.score >= 2
                                ? 'bg-yellow-500'
                                : 'bg-red-500'
                        }`}
                        style={{ width: `${(strength.score / 5) * 100}%` }}
                      />
                    </div>
                    <p className='text-muted-foreground text-xs'>
                      Strength:{' '}
                      <span className='font-medium'>{strength.text}</span>
                    </p>
                  </div>
                )}

                <ul className='text-muted-foreground space-y-1 text-xs'>
                  <li
                    className={newPassword.length >= 6 ? 'text-green-600' : ''}
                  >
                    • At least 6 characters
                  </li>
                  <li
                    className={newPassword.length >= 8 ? 'text-green-600' : ''}
                  >
                    • 8+ characters for better security
                  </li>
                  <li
                    className={
                      /[A-Z]/.test(newPassword) ? 'text-green-600' : ''
                    }
                  >
                    • Include uppercase letters
                  </li>
                  <li
                    className={
                      /[0-9]/.test(newPassword) ? 'text-green-600' : ''
                    }
                  >
                    • Include numbers
                  </li>
                  <li
                    className={
                      /[^A-Za-z0-9]/.test(newPassword) ? 'text-green-600' : ''
                    }
                  >
                    • Include special characters
                  </li>
                </ul>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='confirmPassword'>Confirm New Password</Label>
                <div className='relative'>
                  <IconKey className='text-muted-foreground absolute top-3 left-3 h-4 w-4' />
                  <Input
                    id='confirmPassword'
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder='Confirm new password'
                    className='pr-10 pl-10'
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <button
                    type='button'
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className='text-muted-foreground hover:text-foreground absolute top-3 right-3'
                  >
                    {showConfirmPassword ? (
                      <IconEyeOff className='h-4 w-4' />
                    ) : (
                      <IconEye className='h-4 w-4' />
                    )}
                  </button>
                </div>
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className='text-xs text-red-600 dark:text-red-400'>
                    Passwords do not match
                  </p>
                )}
              </div>

              <button
                type='submit'
                disabled={
                  loading ||
                  !newPassword ||
                  !confirmPassword ||
                  newPassword !== confirmPassword
                }
                className={cn(
                  buttonVariants(),
                  'w-full',
                  (loading ||
                    !newPassword ||
                    !confirmPassword ||
                    newPassword !== confirmPassword) &&
                    'cursor-not-allowed opacity-70'
                )}
              >
                {loading ? 'Resetting Password...' : 'Reset Password'}
              </button>

              {/* Security notice */}
              <div className='rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-900/20'>
                <p className='text-xs text-amber-800 dark:text-amber-400'>
                  <strong>Security Tip:</strong> Use a unique password that you
                  don't use elsewhere. Consider using a password manager to
                  generate and store strong passwords.
                </p>
              </div>
            </form>
          )}

          {/* Additional links */}
          <div className='text-muted-foreground w-full space-y-2 text-center text-sm'>
            <p>
              Remember your password?{' '}
              <Link
                href='/auth/sign-in'
                className='font-medium text-amber-600 underline-offset-4 hover:text-amber-700 hover:underline dark:text-amber-400 dark:hover:text-amber-300'
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
