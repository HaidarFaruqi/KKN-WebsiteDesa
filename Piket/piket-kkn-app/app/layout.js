import './globals.css';

export const metadata = {
  title: 'Piket KKN',
  description: 'Jadwal piket posko KKN: cek tugasmu dan dapat pengingat tiap malam.',
  applicationName: 'Piket KKN',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Piket KKN', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#EC835A',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
