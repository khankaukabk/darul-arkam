import type { Metadata, Viewport } from 'next';
import { Hind_Siliguri, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['400', '500', '600', '700', '800'],
});

const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  variable: '--font-bengali',
  weight: ['400', '500', '600', '700'],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://darularkammadrasha.org';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0B2545',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Darul Arkam Madrasha (দারুল আরকাম মাদ্রাসা) | Purba Madarbari, Chattogram',
    template: '%s | Darul Arkam Madrasha',
  },
  description:
    'Founded in 2001 at Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari, Chattogram. Offering Nursery–Class 3 (Noorani Board), Class 4–5 (Bangladesh Madrasah Education Board), Najera, and Residential/Non-Residential Hifzul Quran.',
  keywords: [
    'Darul Arkam Madrasha',
    'দারুল আরকাম মাদ্রাসা',
    'Darul Arkam Chittagong',
    'Madrasha in Chattogram',
    'Purba Madarbari Madrasha',
    'Hifzkhana in Chattogram',
    'Noorani Madrasha Chattogram',
    'Bangladesh Madrasah Education Board primary school Chattogram',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_BD',
    url: SITE_URL,
    siteName: 'Darul Arkam Madrasha',
    title: 'Darul Arkam Madrasha | দারুল আরকাম মাদ্রাসা — Chattogram',
    description:
      'Nursery to Class 5 (Noorani & Bangladesh Madrasah Education Board), Najera & Residential/Day Hifzkhana in Purba Madarbari, Chattogram. Est. 2001.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Darul Arkam Madrasha — Purba Madarbari, Chattogram',
    description:
      'Nursery to Class 5, Najera & Hifzkhana in our own CCTV-monitored academic building. Call 01816-802292.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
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
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'Darul Arkam Madrasha',
    alternateName: 'দারুল আরকাম মাদ্রাসা',
    url: SITE_URL,
    foundingDate: '2001',
    telephone: '+8801816802292',
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+8801816802292',
        contactType: 'admissions',
        areaServed: 'BD',
        availableLanguage: ['English', 'Bengali'],
      },
      {
        '@type': 'ContactPoint',
        telephone: '+8801828769821',
        contactType: 'customer support',
        name: 'Hifzkhana Desk',
      },
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari',
      addressLocality: 'Chattogram',
      addressRegion: 'Chattogram Division',
      addressCountry: 'BD',
    },
    department: [
      { '@type': 'Organization', name: 'Pre-Primary Department (Nursery & KG)' },
      { '@type': 'Organization', name: 'Primary Department (Class 1 to Class 5)' },
      { '@type': 'Organization', name: 'Hifzul Quran Department (Residential & Non-Residential)' },
      { '@type': 'Organization', name: 'Najera Department' },
    ],
  };

  return (
    <html lang="en" className={`${jakarta.variable} ${hindSiliguri.variable}`}>
      <body className="font-sans antialiased bg-[#F8FAFC] text-[#0F172A] selection:bg-blue-100 selection:text-[#0B2545] overflow-x-hidden">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
      </body>
    </html>
  );
}
