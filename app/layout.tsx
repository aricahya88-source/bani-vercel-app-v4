import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bani App',
  description: 'Aplikasi pencatatan keluarga dan silsilah bani',
  manifest: '/manifest.json',
  icons: { icon: '/icon.svg' }
};

export const viewport: Viewport = {
  themeColor: '#0A7C6E'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
