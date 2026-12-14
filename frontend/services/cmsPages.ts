import { apiRequest } from './api';
import type { PageContent } from '@/types';

export type CmsPage = PageContent & { isSystem?: boolean };
export const CMS_PAGES_CHANGED = 'teknikoai:cms-pages-changed';
export const SYSTEM_CMS_SLUGS = ['about', 'careers', 'faqs', 'infrastructure', 'privacy-policy', 'projects', 'terms-and-conditions'];
const RESERVED = new Set([...SYSTEM_CMS_SLUGS, 'admin', 'india', 'student', 'pages', 'api', 'courses', 'categories', 'admission', 'blog', 'contact', 'events', 'faculty', 'gallery', 'placements', 'register', 'testimonials', 'verify-certificate', '_next', 'robots', 'sitemap', 'favicon']);
export const slugifyPage = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const isValidCustomSlug = (slug: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !/^[a-f0-9]{24}$/.test(slug) && !RESERVED.has(slug);
export const cmsPageUrl = (page: Pick<CmsPage, 'slug'>) => SYSTEM_CMS_SLUGS.includes(page.slug) || isValidCustomSlug(page.slug) ? `/${page.slug}` : `/pages/${encodeURIComponent(page.slug)}`;

export async function listCmsPages(): Promise<CmsPage[]> {
  const all: CmsPage[] = [];
  for (let page = 1; ; page++) {
    const res = await apiRequest<CmsPage[]>(`/pages?includeInactive=true&limit=100&page=${page}`);
    all.push(...(res.data || []));
    if (page >= (res.meta?.totalPages || 1)) return all;
  }
}
