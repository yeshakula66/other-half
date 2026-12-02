import type { Metadata, Viewport } from 'next';
import { Anton, Inter } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const display = Anton({ weight: '400', subsets: ['latin'], variable: '--font-display' });
const sans = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'OTHER HALF — a photobooth for two people in two places',
  description: 'Take four photos, send a link, and your person finishes the strip from wherever they are.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#F5F1E9' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Link href="/" className="font-display text-2xl uppercase tracking-tight">Other Half</Link>
        </header>
        <main className="mx-auto max-w-6xl px-5 pb-20">{children}</main>
      </body>
    </html>
  );
}
