'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { apiRequest, resolveMediaUrl } from '@/services/api';

export default function BlogPage() {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ status: 'Published', limit: '30' });
    if (search) params.set('search', search);
    apiRequest<any[]>(`/blogs?${params.toString()}`, { skipAuth: true })
      .then((res) => setBlogs(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <PublicShell>
      <section
        className="py-12 text-white"
        style={{ background: 'linear-gradient(120deg, var(--color-primary, #102f68) 0%, var(--color-accent, #155eef) 100%)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-[28px] font-bold sm:text-[32px]">Tech Blog & Career Articles</h1>
          <p className="mt-2 max-w-2xl text-[14px] text-blue-100">
            Tutorials, industry insights, and career roadmaps authored by our faculty.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="relative mb-8 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-[#155eef]" />
          <input
            type="text"
            placeholder="Search articles..."
            className="input-field pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-72 animate-pulse rounded-xl bg-slate-200" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {blogs.map((b) => (
              <div key={b._id} className="card flex flex-col overflow-hidden hover:border-[#155eef]/40 hover:shadow-md">
                {b.featuredImage && (
                  <img src={resolveMediaUrl(b.featuredImage)} alt={b.title} className="h-48 w-full object-cover" />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[12px] font-bold uppercase text-[#155eef]">{b.category}</span>
                  <h2 className="mt-1.5 text-[16px] font-bold text-[#102f68]">
                    <Link href={`/blog/${b.slug}`} className="hover:text-[#155eef]">{b.title}</Link>
                  </h2>
                  <p className="mt-2 flex-1 text-[14px] text-slate-600">{b.excerpt}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[12px] text-slate-500">
                    <span>By {b.authorName}</span>
                    <Link href={`/blog/${b.slug}`} className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#155eef] hover:underline">
                      Read <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
