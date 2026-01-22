import { Geist_Mono, Inter } from 'next/font/google';

import { cn } from '@/lib/utils';

// Only load fonts that are actually used in theme.css
// Removed: Poppins, Instrument_Sans, Noto_Sans_Mono, Mulish (unused)

const fontMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono'
});

const fontInter = Inter({
  subsets: ['latin'],
  variable: '--font-inter'
});

export const fontVariables = cn(fontMono.variable, fontInter.variable);
