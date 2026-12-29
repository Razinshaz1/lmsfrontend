import type { Metadata } from 'next';
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google';
import { AuthBootstrap } from '@/components/AuthBootstrap';
import { Navbar } from '@/components/Navbar';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'CourseFlow — Structured Video Learning',
  description:
    'A calm, editorial, YouTube-powered Learning Management System with sequential lessons and saved progress.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${plusJakartaSans.variable}`}>
      <body className="min-h-screen bg-[#F6F9F8] font-sans text-[#112220]">
        <AuthBootstrap />
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
