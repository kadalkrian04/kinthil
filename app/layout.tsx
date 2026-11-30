import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'IRSAND GADGET — Jual Beli & Tukar Tambah Smartphone',
  description:
    'Sistem manajemen penjualan, pencatatan arus kas, dan invoice resmi IRSAND GADGET.',
  icons: {
    icon: '/icon-irsand.png',
    shortcut: '/icon-irsand.png',
    apple: '/icon-irsand.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}