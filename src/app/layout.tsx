import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'Global Computer Institute — Enterprise Portal',
  description: 'Global Computer Institute & Global Academy, Jalalabad (West), Punjab — ISO 9001:2015 Certified',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#155EEF',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
