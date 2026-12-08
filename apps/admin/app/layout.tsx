import './globals.css';
import React from 'react';
import { ThemeProvider } from '@ethioluck/ui';

export const metadata = {
  title: 'EthioLuck — Admin Operations & Oversight Portal',
  description: 'Operations, MoR tax remittance, and draw oversight dashboard for EthioLuck',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="bg-surface text-on-surface min-h-screen transition-colors duration-200 antialiased font-sans" suppressHydrationWarning>
        <ThemeProvider defaultTheme="dark">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
