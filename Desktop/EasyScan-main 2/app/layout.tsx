import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { Toaster } from '@/components/ui/toaster';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://easyscan.app'),
  title: 'EasyScan — Scan, Convert & Manage Documents Effortlessly',
  description:
    'Transform images into PDFs, merge files, extract text, and organize documents in one powerful toolkit. Premium document scanning, OCR, and PDF tools for desktop and mobile.',
  viewport: {
    width: 'device-width',
    initialScale: 1,
  },
  keywords: [
    'PDF tools',
    'document scanner',
    'OCR text extraction',
    'merge PDF',
    'split PDF',
    'compress PDF',
    'image to PDF',
  ],
  authors: [{ name: 'EasyScan' }],
  openGraph: {
    title: 'EasyScan — Scan, Convert & Manage Documents Effortlessly',
    description:
      'Transform images into PDFs, merge files, extract text, and organize documents in one powerful toolkit.',
    type: 'website',
    siteName: 'EasyScan',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EasyScan — Scan, Convert & Manage Documents Effortlessly',
    description:
      'Transform images into PDFs, merge files, extract text, and organize documents in one powerful toolkit.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <div className="relative flex min-h-dvh flex-col">
            <Navbar />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
