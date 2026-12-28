import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Darul Arkam Madrasha',
    short_name: 'Darul Arkam',
    description:
      'Nursery to Class 5 (Noorani & Bangladesh Madrasah Education Board), Najera & Hifzkhana — Purba Madarbari, Chattogram.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF8F2',
    theme_color: '#02261A',
    icons: [
      {
        src: '/icon',
        sizes: '192x192',
        type: 'image/png',
      },
    ],
  };
}
