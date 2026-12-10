'use client';

import React, { useEffect, useState } from 'react';
import { Quote, Star } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { apiRequest, resolveMediaUrl } from '@/services/api';

export default function TestimonialsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<any[]>('/testimonials?isActive=true&limit=50', { skipAuth: true })
      .then((res) => setItems(res.data || []))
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
          <h1 className="text-[28px] font-bold sm:text-[32px]">Student Testimonials & Success Stories</h1>
          <p className="mt-2 max-w-2xl text-[14px] text-blue-100">
            Verified stories from graduates working across top software, analytics, and finance teams.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-56 animate-pulse rounded-xl bg-slate-200" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {items.map((t) => (
              <div key={t._id} className="card flex flex-col justify-between p-6 hover:border-[#155eef]/40 hover:shadow-md">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5 text-[#155eef]">
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <Quote className="h-5 w-5 text-[#bfd4ff]" />
                  </div>
                  <p className="mt-4 text-[14px] leading-relaxed text-slate-700">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <img
                    src={resolveMediaUrl(t.studentPhoto) || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80'}
                    alt={t.studentName}
                    className="h-11 w-11 rounded-full object-cover ring-2 ring-[#eef4ff]"
                  />
                  <div>
                    <div className="text-[16px] font-bold text-[#102f68]">{t.studentName}</div>
                    <div className="text-[12px] font-semibold text-[#155eef]">{t.courseName}</div>
                    <div className="text-[12px] text-slate-500">
                      {t.designation}{t.company ? ` @ ${t.company}` : ''}
                    </div>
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
