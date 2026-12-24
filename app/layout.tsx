import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AuthBootstrap } from '@/components/AuthBootstrap';
import { Navbar } from '@/components/Navbar';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'CourseFlow — Structured Video Learning',
  description:
    'A clean, distraction-free, YouTube-powered Learning Management System with sequential lessons and saved progress.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen font-sans">
        <AuthBootstrap />
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
