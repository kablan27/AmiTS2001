
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AmiTS 2001 - INPHB - Connectez-vous à votre espace membre',
  description: 'Application de gestion de l\'Amicale des Techniciens Supérieurs promotion 2001 - INP-HB',
  keywords: ['AmiTS 2001 - INPHB', 'INP-HB', 'amicale', 'techniciens supérieurs', 'promotion 2001'],
  icons: {
    icon: '/logo-amits.png',
    shortcut: '/logo-amits.png',
    apple: '/logo-amits.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
