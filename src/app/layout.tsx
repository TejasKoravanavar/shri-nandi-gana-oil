import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { TooltipProvider } from '@/components/ui/tooltip';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
});

export const metadata: Metadata = {
  title: {
    default: 'Shri Nandi Cold Press Oil | Pure Traditional Wooden Gana Oils',
    template: '%s | Shri Nandi Cold Press Oil',
  },
  description:
    'Buy pure traditional cold pressed oils made with wooden gana. 100% natural, chemical free. Groundnut, Coconut, Sunflower, Safflower oils. Free shipping above ₹999.',
  keywords: [
    'cold pressed oil',
    'wooden gana oil',
    'groundnut oil',
    'coconut oil',
    'sunflower oil',
    'safflower oil',
    'organic foods',
    'natural oil',
    'chemical free oil',
    'Karnataka',
    'Gadag',
    'Hombal',
  ],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  openGraph: {
    title: 'Shri Nandi Cold Press Oil',
    description: 'Pure Traditional Cold Pressed Oils - 100% Natural, Chemical Free, Wooden Gana',
    url: '/',
    siteName: 'Shri Nandi Cold Press Oil',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shri Nandi Cold Press Oil',
    description: 'Pure Traditional Cold Pressed Oils - 100% Natural, Chemical Free, Wooden Gana',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased min-h-screen bg-cream text-gray-900">
        <TooltipProvider>
          {children}
          <Toaster position="top-center" reverseOrder={false} />
        </TooltipProvider>
      </body>
    </html>
  );
}
