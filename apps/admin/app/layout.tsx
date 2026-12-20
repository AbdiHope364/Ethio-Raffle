import './globals.css';
import React from 'react';
import { AdminAuthProvider } from '../lib/auth-context';

export const metadata = {
  title: 'EthioLuck Admin Console',
  description:
    'Enterprise administration, financial oversight, and regulatory compliance console for EthioLuck.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-admin-bg text-admin-text min-h-screen antialiased">
        <AdminAuthProvider>{children}</AdminAuthProvider>
      </body>
    </html>
  );
}
