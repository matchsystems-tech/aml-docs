import 'fumadocs-ui/style.css';
import './theme-contract.scss';
import './surface-theme.scss';
import './global.scss';

import { Provider } from './provider';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    default: 'MatchSystems Documentation',
    template: '%s | MatchSystems Docs',
  },
  description: 'MatchSystems AML API, Analyzer, and Markup documentation.',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
