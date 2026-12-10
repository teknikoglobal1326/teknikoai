'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { apiRequest, resolveMediaUrl } from '@/services/api';

export default function BlogDetailPage({ params }: { params: { slug: string } }) {
  const [blog, setBlog] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<any>(`/blogs/${params.slug}`, { skipAuth: true })
      .then((res) => setBlog(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.slug]);

  return (
    <PublicShell>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#102f68] hover:text-[#155eef]">
          <ArrowLeft className="h-4 w-4" /> Back to Articles
        </Link>

        {loading ? (
          <div className="mt-6 h-80 animate-pulse rounded-xl bg-slate-200" />
        ) : !blog ? (
          <div className="card mt-8 p-8 text-center text-[14px]">Article not found.</div>
        ) : (
          <article className="mt-6 space-y-6">
            <span className="rounded bg-[#eef4ff] px-3 py-1 text-[12px] font-bold text-[#155eef]">{blog.category}</span>
            <h1 className="text-[28px] font-bold text-[#102f68] sm:text-[32px]">{blog.title}</h1>
            <div className="flex flex-wrap gap-5 text-[12px] text-slate-500">
              <span className="flex items-center gap-1.5"><User className="h-4 w-4 text-[#155eef]" /> {blog.authorName}</span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#155eef]" />
                {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}
              </span>
            </div>
            {blog.featuredImage && (
              <img src={resolveMediaUrl(blog.featuredImage)} alt={blog.title} className="max-h-96 w-full rounded-2xl object-cover" />
            )}
            <div className="card p-6 sm:p-8">
              <div className="whitespace-pre-line text-[14px] leading-relaxed text-slate-700">{blog.content}</div>
            </div>
            {blog.tags && blog.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {blog.tags.map((tag: string) => (
                  <span key={tag} className="rounded-full bg-[#eef4ff] px-3 py-1 text-[12px] font-medium text-[#102f68]">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </article>
        )}
      </div>
    </PublicShell>
  );
}
