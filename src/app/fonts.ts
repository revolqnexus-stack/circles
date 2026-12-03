import { Instrument_Serif, Plus_Jakarta_Sans } from 'next/font/google';

// Self-hosted by Next at build time; latin subset only to keep pages light.
// Malayalam text falls back to the system's Malayalam font (see --font-sans).
export const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
});

export const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: 'italic',
  variable: '--font-instrument',
  display: 'swap',
  fallback: ['Georgia', 'serif'],
});
