import { siteConfig } from '@/config/site';

import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const publicPages = [
    { path: '/', priority: 1 },
    { path: '/download/', priority: 0.8 },
    { path: '/contact/', priority: 0.6 },
    { path: '/legal/terms/', priority: 0.3 },
    { path: '/legal/privacy/', priority: 0.3 },
  ];

  return publicPages.map(({ path, priority }) => ({
    url: new URL(path, siteConfig.url).toString(),
    changeFrequency: 'monthly' as const,
    priority,
  }));
}
