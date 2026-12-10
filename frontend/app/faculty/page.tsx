'use client';

import React, { useEffect, useState } from 'react';
import { Linkedin, Mail } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { apiRequest, resolveMediaUrl } from '@/services/api';
import { Trainer } from '@/types';

export default function FacultyPage() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<Trainer[]>('/trainers?status=Active&limit=50', { skipAuth: true })
      .then((res) => setTrainers(res.data || []))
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
          <h1 className="text-[28px] font-bold sm:text-[32px]">Our Faculty & Expert Trainers</h1>
          <p className="mt-2 max-w-2xl text-[14px] text-blue-100">
            Learn directly from industry practitioners, architects, and certified mentors.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-80 animate-pulse rounded-xl bg-slate-200" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {trainers.map((t) => (
              <div key={t._id} className="card flex flex-col justify-between p-6 text-center hover:border-[#155eef]/40 hover:shadow-md">
                <div>
                  <img
                    src={resolveMediaUrl(t.photo) || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&q=80'}
                    alt={t.name}
                    className="mx-auto h-28 w-28 rounded-full object-cover ring-4 ring-[#eef4ff]"
                  />
                  <h2 className="mt-4 text-[16px] font-bold text-[#102f68]">{t.name}</h2>
                  <p className="text-[12px] font-semibold text-[#155eef]">{t.designation}</p>
                  <p className="mt-1 text-[12px] text-slate-500">{t.qualification} • {t.experience}</p>
                  <p className="mt-3 text-[14px] leading-relaxed text-slate-600">{t.bio}</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                    {(t.skills || []).map((sk) => (
                      <span key={sk} className="rounded bg-[#eef4ff] px-2 py-0.5 text-[12px] font-medium text-[#102f68]">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-5 flex justify-center gap-3 border-t border-slate-100 pt-4">
                  <a href={`mailto:${t.email}`} className="text-slate-500 transition hover:text-[#155eef]">
                    <Mail className="h-4 w-4" />
                  </a>
                  {t.socialLinks?.linkedin && (
                    <a href={t.socialLinks.linkedin} target="_blank" rel="noreferrer" className="text-slate-500 transition hover:text-[#155eef]">
                      <Linkedin className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
