'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { apiRequest, resolveMediaUrl } from '@/services/api';

export default function GalleryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [album, setAlbum] = useState('all');
  const [selected, setSelected] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<any[]>('/gallery?isActive=true&limit=100', { skipAuth: true })
      .then((res) => setItems(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const albums = ['all', ...Array.from(new Set(items.map((i) => i.album).filter(Boolean)))];
  const filtered = album === 'all' ? items : items.filter((i) => i.album === album);

  return (
    <PublicShell>
      <section
        className="py-12 text-white"
        style={{ background: 'linear-gradient(120deg, var(--color-primary, #102f68) 0%, var(--color-accent, #155eef) 100%)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-[28px] font-bold sm:text-[32px]">Campus & Student Gallery</h1>
          <p className="mt-2 max-w-2xl text-[14px] text-blue-100">
            Inside our practical computer labs, workshops, hackathons, and placement drives.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-2">
          {albums.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAlbum(a)}
              className={`rounded-full px-4 py-2 text-[14px] font-semibold capitalize transition ${
                album === a
                  ? 'bg-[#155eef] text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-[#102f68] hover:border-[#155eef] hover:bg-[#eef4ff]'
              }`}
            >
              {a === 'all' ? 'All Albums' : a}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-56 animate-pulse rounded-xl bg-slate-200" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((item) => (
              <div
                key={item._id}
                onClick={() => setSelected(item)}
                className="card cursor-pointer overflow-hidden hover:border-[#155eef]/40 hover:shadow-md"
              >
                {item.mediaType === 'video' ? (
                  <video src={resolveMediaUrl(item.url)} className="h-48 w-full object-cover" controls />
                ) : (
                  <img src={resolveMediaUrl(item.url)} alt={item.title} className="h-48 w-full object-cover" />
                )}
                <div className="p-4">
                  <span className="text-[12px] font-bold uppercase text-[#155eef]">{item.album}</span>
                  <h3 className="mt-1 text-[16px] font-bold text-[#102f68]">{item.title}</h3>
                  {item.caption && <p className="mt-1 text-[12px] text-slate-500">{item.caption}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setSelected(null)}>
            <div className="relative max-w-3xl overflow-hidden rounded-2xl bg-white" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-[#102f68] shadow"
              >
                <X className="h-5 w-5" />
              </button>
              {selected.mediaType === 'video' ? (
                <video src={resolveMediaUrl(selected.url)} controls className="max-h-[70vh] w-full" />
              ) : (
                <img src={resolveMediaUrl(selected.url)} alt={selected.title} className="max-h-[70vh] w-full bg-black object-contain" />
              )}
              <div className="p-4">
                <h3 className="text-[16px] font-bold text-[#102f68]">{selected.title}</h3>
                <p className="text-[14px] text-slate-600">{selected.caption}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </PublicShell>
  );
}
