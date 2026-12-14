'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { PublicShell } from './PublicShell';
import { apiRequest } from '@/services/api';
import { PageContent } from '@/types';
import { CmsPageHeading, CmsPageLayout } from './CmsPageLayout';
import { VisualPageRenderer, isVisualDesign } from '@/components/page-builder/VisualRenderer';

export function DynamicCmsPage({
  slug,
  fallbackTitle,
  initialPage,
  ctaHref = '/admission',
  ctaLabel = 'Apply for Admission',
}: {
  slug: string;
  fallbackTitle: string;
  initialPage?: PageContent;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  const [page, setPage] = useState<PageContent | null>(initialPage || null);
  const [loading, setLoading] = useState(!initialPage);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialPage) { setPage(initialPage); setLoading(false); setError(''); return; }
    let active = true;
    setPage(null); setError(''); setLoading(true);
    apiRequest<PageContent>(`/pages/${encodeURIComponent(slug)}`, { skipAuth: true })
      .then((res) => { if (!active) return; if (res.data?.isPublished === true) setPage(res.data); else setError('This page is not published or is unavailable.'); })
      .catch((err) => { if (active) setError((err as Error).message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug, initialPage]);

  useEffect(() => { if (page) document.title = `${page.seoTitle || page.title} | TeknikoAI`; }, [page]);

  return (
    <PublicShell>
      {loading || error || !page ? (
        <>
          <CmsPageHeading title={page?.title || fallbackTitle} subtitle={page?.subtitle} />
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            {loading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-8 w-1/3 rounded bg-slate-200" />
                <div className="h-32 rounded bg-slate-200" />
              </div>
            ) : (
              <div className="card p-8 text-center">
                <p className="text-[14px] text-slate-600">{error || 'This page is unavailable.'}</p>
                <Link href="/" className="btn-navy mt-4">Back to Home</Link>
              </div>
            )}
          </div>
        </>
       ) : isVisualDesign(page.visualDesign) && !page.visualDesign.legacyAppearance ? <VisualPageRenderer design={page.visualDesign} /> : <CmsPageLayout page={page} ctaHref={ctaHref} ctaLabel={ctaLabel} />}
    </PublicShell>
  );
}
