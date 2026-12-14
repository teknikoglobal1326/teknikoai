import type { Metadata } from 'next';
import type { PageContent } from '@/types';
import { API_URL, resolveMediaUrl } from './api';

export async function getPublishedCmsPage(slug: string): Promise<PageContent | null> {
  const response = await fetch(`${API_URL}/pages/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Unable to load the website page.');
  const { data } = await response.json() as { data?: PageContent };
  return data?.isPublished === true ? data : null;
}

export async function getCmsMetadata(slug: string): Promise<Metadata> {
  try {
    const data = await getPublishedCmsPage(slug);
    if (!data) return { title: 'Page unavailable', robots: { index: false, follow: false } };
    const title = data.seoTitle || data.title;
    const description = data.seoDescription || data.subtitle || data.content?.slice(0, 160);
    return { title, description, openGraph: { title, description, ...(data.heroImage ? { images: [resolveMediaUrl(data.heroImage)] } : {}) } };
  } catch { return { robots: { index: false, follow: false } }; }
}
