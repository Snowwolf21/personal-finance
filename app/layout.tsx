import type { Metadata, Viewport } from 'next';
import { Public_Sans } from 'next/font/google';
import './globals.css';
import AppShell from '@/components/AppShell';

const publicSans = Public_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-public-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Finance App — Personal Finance Dashboard',
  description:
    'Track your income, expenses, budgets, savings pots, and recurring bills all in one place.',
  keywords: [
    'personal finance',
    'budget tracker',
    'finance dashboard',
    'savings pots',
    'recurring bills',
  ],
  authors: [{ name: 'Personal Finance Team' }],
};

export const viewport: Viewport = {
  themeColor: '#201f24',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={publicSans.variable}>
      <body>
        <a
          href="#main-content"
          className="sr-only"
          style={{ position: 'absolute', zIndex: 9999 }}
        >
          Skip to main content
        </a>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
