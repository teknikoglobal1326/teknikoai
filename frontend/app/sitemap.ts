import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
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

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));
}
