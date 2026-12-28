import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Darul Arkam Madrasha',
    short_name: 'Darul Arkam',
    description:
      'Nursery to Class 5, Najera & Hifzkhana at Saikat Bhaban, Purba Madarbari, Chattogram.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F8FAFC',
    theme_color: '#0B2545',
    icons: [
      {
        src: '/icon',
        sizes: '192x192',
        type: 'image/png',
      },
    ],
  };
}
