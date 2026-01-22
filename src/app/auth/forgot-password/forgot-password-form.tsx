'use client';

import { useState } from 'react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { requestPasswordReset } from '@/lib/actions/users';
import { IconArrowLeft, IconCheck, IconX, IconMail } from '@tabler/icons-react';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await requestPasswordReset(email);
      if (result.success) {
        setSuccess(true);
      } else {
        setError(result.message || 'Failed to send reset email');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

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

      {/* Right side - Forgot password form */}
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
              Reset Your Password
            </h1>
            <p className='text-muted-foreground text-sm'>
              Enter your email address and we'll send you a link to reset your
              password
            </p>
          </div>

          {/* Success message */}
          {success && (
            <div className='w-full rounded-lg bg-green-50 p-4 dark:bg-green-900/20'>
              <div className='flex items-center gap-3'>
                <div className='rounded-full bg-green-100 p-2 dark:bg-green-800'>
                  <IconCheck className='h-5 w-5 text-green-600 dark:text-green-400' />
                </div>
                <div className='flex-1'>
                  <h3 className='font-medium text-green-800 dark:text-green-300'>
                    Check your email
                  </h3>
                  <p className='text-sm text-green-700 dark:text-green-400'>
                    If an account exists with {email}, you will receive a
                    password reset link shortly.
                  </p>
                  <p className='mt-2 text-xs text-green-600 dark:text-green-500'>
                    Didn't receive the email? Check your spam folder or{' '}
                    <button
                      type='button'
                      onClick={() => setSuccess(false)}
                      className='font-medium underline hover:no-underline'
                    >
                      try again
                    </button>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error message */}
          {error && !success && (
            <div className='w-full rounded-lg bg-red-50 p-4 dark:bg-red-900/20'>
              <div className='flex items-center gap-3'>
                <div className='rounded-full bg-red-100 p-2 dark:bg-red-800'>
                  <IconX className='h-5 w-5 text-red-600 dark:text-red-400' />
                </div>
                <div className='flex-1'>
                  <p className='text-sm text-red-700 dark:text-red-400'>
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Forgot password form */}
          {!success && (
            <form onSubmit={handleSubmit} className='w-full space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='email'>Email Address</Label>
                <div className='relative'>
                  <IconMail className='text-muted-foreground absolute top-3 left-3 h-4 w-4' />
                  <Input
                    id='email'
                    type='email'
                    placeholder='you@example.com'
                    className='pl-10'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <p className='text-muted-foreground text-xs'>
                  Enter the email address associated with your account
                </p>
              </div>

              <button
                type='submit'
                disabled={loading || !email}
                className={cn(
                  buttonVariants(),
                  'w-full',
                  loading && 'cursor-not-allowed opacity-70'
                )}
              >
                {loading ? 'Sending reset link...' : 'Send Reset Link'}
              </button>

              {/* Security notice */}
              <div className='rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-900/20'>
                <p className='text-xs text-amber-800 dark:text-amber-400'>
                  <strong>Security Note:</strong> For security reasons, we don't
                  reveal whether an email address is registered. If it exists in
                  our system, you'll receive a reset link.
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
