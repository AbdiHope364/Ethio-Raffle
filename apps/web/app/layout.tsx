import './globals.css';
import React from 'react';
import { ThemeProvider } from '@ethioluck/ui';

export const metadata = {
  title: 'EthioLuck — Ethiopia’s Premier Provably Fair Digital Raffle Marketplace',
  description: 'Verified, provably fair digital raffles and lotteries in Ethiopia. Win vehicles, electronics, and cash prizes with seamless Telebirr, CBE Birr, and Chapa checkout.',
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
