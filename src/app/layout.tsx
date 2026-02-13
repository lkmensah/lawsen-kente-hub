
import type {Metadata} from 'next';
import './globals.css';
import {Navbar} from '@/components/navbar';
import {Toaster} from '@/components/ui/toaster';
import {FirebaseClientProvider} from '@/firebase';

export const metadata: Metadata = {
  title: {
    default: 'Lawsen Kente Hub | Authentic Ghanaian Heritage',
    template: '%s | Lawsen Kente Hub'
  },
  description: 'Premium collection of hand-woven Kente cloths and African accessories. Directly from the master looms of Bonwire, Ghana.',
  keywords: ['Kente cloth', 'Ghanaian heritage', 'authentic Kente', 'Bonwire Kente', 'African textiles', 'hand-woven fabric'],
  authors: [{ name: 'Lawsen Kente Hub' }],
  creator: 'Lawsen Kente Hub',
  publisher: 'Lawsen Kente Hub',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_GH',
    url: 'https://lawsenkentehub.com',
    siteName: 'Lawsen Kente Hub',
    title: 'Lawsen Kente Hub | Authentic Ghanaian Heritage',
    description: 'Discover the world\'s most exquisite hand-woven Kente cloths, directly from master weavers.',
    images: [
      {
        url: 'https://picsum.photos/seed/kente-og/1200/630',
        width: 1200,
        height: 630,
        alt: 'Lawsen Kente Hub Collection',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lawsen Kente Hub | Authentic Ghanaian Heritage',
    description: 'Premium hand-woven Kente cloths and African accessories.',
    images: ['https://picsum.photos/seed/kente-twitter/1200/630'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=PT+Sans:wght@400;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased min-h-screen">
        <FirebaseClientProvider>
          <Navbar />
          <main className="pt-16">
            {children}
          </main>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
