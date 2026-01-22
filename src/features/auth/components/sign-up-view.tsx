import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Metadata } from 'next';
import Link from 'next/link';
import UserAuthForm from './user-auth-form';

export const metadata: Metadata = {
  title: 'Authentication',
  description: 'Authentication forms built using the components.',
};

export default function SignUpViewPage() {
  return (
    <div className="relative h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
      
      {/* Top-right navigation button */}
      <Link
        href="/auth/sign-in"
        className={cn(
          buttonVariants({ variant: 'ghost' }),
          'absolute top-4 right-4 md:top-8 md:right-8'
        )}
      >
        Sign In
      </Link>

      {/* Left side - Branding and visual section */}
      <div className="bg-muted relative hidden h-full flex-col p-10 text-white lg:flex dark:border-r">
        
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/assets/backgroundLogo.jpg')" }}
        />

        {/* Dark overlay for text contrast */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-slate-900/70 to-blue-900/60" />

        {/* Tech-style grid overlay */}
        <div className="absolute inset-0 opacity-20">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `
                linear-gradient(rgba(212, 175, 55, 0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(212, 175, 55, 0.1) 1px, transparent 1px)
              `,
              backgroundSize: '50px 50px',
            }}
          />
        </div>

        {/* Logo and tagline */}
        <div className="relative z-20 flex flex-col items-start">
          <div className="flex flex-col">
            <div className="flex items-center text-lg font-medium mb-2">
              <img
                src="/assets/LionLokalLogo.png"
                alt="LionLokal Logo"
                className="mr-3 h-10 w-10"
              />
              <span className="font-bold text-2xl">
                <span className="text-logo-gold">Lion</span>
                <span className="text-white"> Lokal</span>
              </span>
            </div>
            <p className="text-sm text-amber-100 font-medium tracking-wide ml-13">
              Empowering Local Projects, Globally Managed
            </p>
          </div>
        </div>

        {/* Center metallic logo */}
        <div className="relative z-20 flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <div
                className="
                  absolute inset-2
                  blur-xl
                  opacity-25
                  bg-gradient-to-r
                  from-amber-400
                  via-yellow-500
                  to-amber-400
                  rounded-full
                  scale-100
                "
              />
              <img
                src="/assets/LionLokalLogo.png"
                alt="LionLokal Logo"
                className="relative h-[26rem] w-[26rem] md:h-[30rem] md:w-[30rem] drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Sign up form */}
      <div className="flex h-full items-center justify-center p-4 lg:p-8 bg-slate-50 dark:bg-slate-950">
        <div className="flex w-full max-w-md flex-col items-center justify-center space-y-6">
          
          {/* Form header */}
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
              Create an account
            </h1>
            <p className="text-muted-foreground text-sm">
              Enter your email and password to get started
            </p>
          </div>

          {/* Sign up form */}
          <UserAuthForm mode="signup" />

          {/* Footer link */}
          <p className="text-muted-foreground px-8 text-center text-sm">
            Already have an account?{' '}
           <Link
              href="/auth/sign-in"
              className="text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 font-medium underline-offset-4 hover:underline transition-colors"
            >
              Sign in
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}
