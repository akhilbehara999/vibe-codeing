import React from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AppProvider } from '../context/AppContext';
import LayoutWrapper from '../components/LayoutWrapper';
import '../styles/globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'FileFlow — Your Daily Utility Toolkit',
  description: 'Your privacy-first daily toolkit. Convert files, generate QR codes, compress images, format JSON, and more — all in your browser.',
  keywords: ['file converter', 'image compressor', 'image resizer', 'qr code generator', 'json formatter', 'base64 encoder', 'hash generator'],
  authors: [{ name: 'Pondara Akhil Behara' }],
};

export const viewport = {
  themeColor: '#6366f1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} dark`} style={{ colorScheme: 'dark' }}>
      <body className="bg-slate-950 font-sans antialiased">
        <AppProvider>
          <LayoutWrapper>
            {children}
          </LayoutWrapper>
        </AppProvider>
      </body>
    </html>
  );
}
