'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { apiRequest, resolveMediaUrl } from '@/services/api';

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<any[]>('/events?limit=50', { skipAuth: true })
      .then((res) => setEvents(res.data || []))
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
          <h1 className="text-[28px] font-bold sm:text-[32px]">Events & Free Technical Workshops</h1>
          <p className="mt-2 max-w-2xl text-[14px] text-blue-100">
            Hands-on seminars, career fairs, coding bootcamps, and industry guest sessions.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2].map((i) => <div key={i} className="h-64 animate-pulse rounded-xl bg-slate-200" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {events.map((ev) => (
              <div key={ev._id} className="card overflow-hidden hover:border-[#155eef]/40 hover:shadow-md">
                {ev.image && (
                  <img src={resolveMediaUrl(ev.image)} alt={ev.title} className="h-52 w-full object-cover" />
                )}
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-[#eef4ff] px-2.5 py-0.5 text-[12px] font-bold text-[#155eef]">{ev.category}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${ev.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                      {ev.status}
                    </span>
                  </div>
                  <h2 className="mt-3 text-[18px] font-bold text-[#102f68]">{ev.title}</h2>
                  <p className="mt-2 text-[14px] text-slate-600">{ev.description}</p>
                  <div className="mt-4 flex flex-wrap gap-4 text-[12px] text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-[#155eef]" />
                      {new Date(ev.eventDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#102f68]" />
                      {ev.venue}
                    </span>
                  </div>
                  <Link href={ev.registrationLink || '/admission'} className="btn-primary mt-5">
                    Register Seat <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
