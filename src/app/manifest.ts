import type { MetadataRoute } from 'next';
import { site, withBasePath } from '@/lib/site';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} - Software Engineering Specialist`,
    short_name: site.name,
    description: site.tagline,
    start_url: withBasePath('/'),
    display: 'standalone',
    background_color: '#11100E',
    theme_color: '#FF4D2E',
    icons: [
      { src: withBasePath('/icon-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: withBasePath('/icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: withBasePath('/icon-maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
