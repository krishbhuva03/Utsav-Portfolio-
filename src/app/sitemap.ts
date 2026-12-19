import type { MetadataRoute } from 'next';
import { getAllProjects } from '@/lib/projects';
import { site } from '@/lib/site';

export const dynamic = 'force-static';

const LAST_UPDATED = new Date('2026-12-18');

export default function sitemap(): MetadataRoute.Sitemap {
  const projects = getAllProjects().map((p) => ({
    url: `${site.url}/projects/${p.slug}/`,
    lastModified: LAST_UPDATED,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [
    {
      url: `${site.url}/`,
      lastModified: LAST_UPDATED,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${site.url}/resume/`,
      lastModified: LAST_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    ...projects,
  ];
}
