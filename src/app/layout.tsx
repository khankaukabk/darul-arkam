import type { Metadata, Viewport } from 'next';
import { Hind_Siliguri, Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['400', '500', '600', '700', '800'],
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  weight: ['600', '700', '800'],
});

const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  variable: '--font-bengali',
  weight: ['400', '500', '600', '700'],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#02261A',
};

export const metadata: Metadata = {
  title: 'Darul Arkam Madrasha | দারুল আরকাম মাদ্রাসা — Purba Madarbari, Chattogram',
  description:
    'Established 2001. Nursery to Class 5 (Noorani & Bangladesh Madrasah Education Board), Najera & Residential/Non-Residential Hifzkhana at Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari, Chattogram.',
  keywords: [
    'Darul Arkam Madrasha',
    'দারুল আরকাম মাদ্রাসা',
    'Madrasha in Chattogram',
    'Purba Madarbari Madrasha',
    'Hifzkhana Chattogram',
    'Noorani Madrasha Chittagong',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'Darul Arkam Madrasha (দারুল আরকাম মাদ্রাসা)',
    foundingDate: '2001',
    telephone: '+8801816802292',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari',
      addressLocality: 'Chattogram',
      addressCountry: 'BD',
    },
  };

  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${playfair.variable} ${hindSiliguri.variable}`}
    >
      <body className="font-sans antialiased bg-[#FAF8F2] text-slate-900 selection:bg-amber-300 selection:text-emerald-950 overflow-x-hidden">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
