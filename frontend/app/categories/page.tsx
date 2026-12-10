'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { apiRequest } from '@/services/api';
import { CourseCategory } from '@/types';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<CourseCategory[]>('/categories', { skipAuth: true })
      .then((res) => setCategories(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <PublicShell>
      <section
        className="py-12 text-white"
        style={{ background: 'linear-gradient(120deg, var(--color-primary, #102f68) 0%, var(--color-accent, #155eef) 100%)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-[28px] font-bold sm:text-[32px]">Course Categories</h1>
          <p className="mt-2 max-w-2xl text-[14px] text-blue-100">
            Browse specialized career tracks from foundational computing to full-stack engineering and cyber security.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/courses?category=${cat.slug}`}
                className="card group flex flex-col justify-between p-6 hover:border-[#155eef] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#eef4ff] text-[#155eef] transition-colors group-hover:bg-[#155eef] group-hover:text-white">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-[#eef4ff] px-2.5 py-1 text-[12px] font-semibold text-[#102f68]">
                      {cat.courseCount ?? 0} Course(s)
                    </span>
                  </div>
                  <h2 className="mt-4 text-[16px] font-bold text-[#102f68] group-hover:text-[#155eef]">{cat.name}</h2>
                  <p className="mt-1.5 text-[14px] text-slate-600">{cat.description}</p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-[14px] font-semibold text-[#155eef]">
                  Explore Courses <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
