'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PublicShell } from './PublicShell';
import { apiRequest, resolveMediaUrl } from '@/services/api';
import { PageContent } from '@/types';

export function DynamicCmsPage({
  slug,
  fallbackTitle,
  ctaHref = '/admission',
  ctaLabel = 'Apply for Admission',
}: {
  slug: string;
  fallbackTitle: string;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  const [page, setPage] = useState<PageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<PageContent>(`/pages/${slug}`, { skipAuth: true })
      .then((res) => setPage(res.data))
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <PublicShell>
      <section
        className="py-12 text-white"
        style={{ background: 'linear-gradient(120deg, var(--color-primary, #102f68) 0%, var(--color-accent, #155eef) 100%)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-[28px] font-bold leading-tight sm:text-[32px]">
            {page?.title || fallbackTitle}
          </h1>
          {page?.subtitle && (
            <p className="mt-2 max-w-3xl text-[14px] text-blue-100">{page.subtitle}</p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-8 w-1/3 rounded bg-slate-200" />
            <div className="h-32 rounded bg-slate-200" />
          </div>
        ) : error ? (
          <div className="card p-8 text-center">
            <p className="text-[14px] text-slate-600">{error}</p>
            <Link href="/" className="btn-navy mt-4">Back to Home</Link>
          </div>
        ) : (
          <div className="space-y-10">
            {page?.heroImage && (
              <img
                src={resolveMediaUrl(page.heroImage)}
                alt={page.title}
                className="max-h-96 w-full rounded-2xl object-cover shadow-sm"
              />
            )}

            {page?.content && (
              <div className="card p-6 sm:p-8">
                <div className="whitespace-pre-line text-[14px] leading-relaxed text-slate-700">
                  {page.content}
                </div>
              </div>
            )}

            {(page?.sections || []).map((sec, idx) => (
              <div key={idx} className="space-y-4">
                {sec.heading && (
                  <h2 className="text-[22px] font-bold text-[#102f68] sm:text-[24px]">{sec.heading}</h2>
                )}
                {sec.body && <p className="text-[14px] text-slate-600">{sec.body}</p>}
                {sec.items && sec.items.length > 0 && (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {sec.items.map((item, itemIdx) => (
                      <div key={itemIdx} className="card p-6 hover:border-[#155eef]/40">
                        {item.tag && (
                          <span className="inline-block rounded bg-[#eef4ff] px-2.5 py-0.5 text-[12px] font-semibold text-[#155eef]">
                            {item.tag}
                          </span>
                        )}
                        <h3 className="mt-2 flex items-start gap-2 text-[16px] font-bold text-[#102f68]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#155eef]" />
                          <span>{item.title}</span>
                        </h3>
                        <p className="mt-2 text-[14px] text-slate-600">{item.description}</p>
                        {item.meta && (
                          <p className="mt-3 text-[12px] font-medium text-[#155eef]">{item.meta}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <div className="card flex flex-col items-start justify-between gap-4 border-[#155eef]/20 bg-[#eef4ff]/60 p-6 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-[18px] font-bold text-[#102f68]">Have questions or ready to enroll?</h3>
                <p className="text-[14px] text-slate-600">Connect with our team or submit your online admission form.</p>
              </div>
              <div className="flex gap-3">
                <Link href="/contact" className="btn-outline">Contact Us</Link>
                <Link href={ctaHref} className="btn-primary">
                  {ctaLabel} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </PublicShell>
  );
}
