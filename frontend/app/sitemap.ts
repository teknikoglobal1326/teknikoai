import { MetadataRoute } from 'next';
import { API_URL } from '@/services/api';
import { cmsPageUrl, type CmsPage } from '@/services/cmsPages';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const routes = [
    '',
    '/about',
    '/courses',
    '/categories',
    '/faculty',
    '/infrastructure',
    '/projects',
    '/testimonials',
    '/gallery',
    '/placements',
    '/careers',
    '/events',
    '/blog',
    '/contact',
    '/register',
    '/admission',
    '/faqs',
    '/privacy-policy',
    '/terms-and-conditions',
    '/verify-certificate',
  ];

  const published: CmsPage[] = [];
  let complete = false;
  try {
    for (let page = 1; ; page++) {
      const response = await fetch(`${API_URL}/pages?isPublished=true&limit=100&page=${page}`, { cache: 'no-store' });
      if (!response.ok) break;
      const result = await response.json() as { data: CmsPage[]; meta?: { totalPages: number } };
      published.push(...(result.data || []).filter(p => p.isPublished));
      if (page >= (result.meta?.totalPages || 1)) { complete = true; break; }
    }
  } catch { /* keep existing static entries if API is unavailable */ }
  const cmsRoutes = new Set(['/about', '/careers', '/faqs', '/infrastructure', '/privacy-policy', '/projects', '/terms-and-conditions']);
  const allRoutes = new Set([...routes.filter(route => !complete || !cmsRoutes.has(route)), ...published.map(cmsPageUrl)]);
  return Array.from(allRoutes).map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));
}
