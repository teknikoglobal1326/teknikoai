'use client';

import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { resolveMediaUrl } from '@/services/api';

export type CmsImageKind = 'hero' | 'section' | 'card';

const frame: Record<CmsImageKind, string> = {
  hero: 'aspect-video sm:aspect-[21/9] overflow-hidden rounded-2xl bg-slate-100',
  section: 'overflow-hidden rounded-xl bg-slate-100',
  card: 'aspect-video overflow-hidden bg-slate-100',
};
const imageClass: Record<CmsImageKind, string> = {
  hero: 'h-full w-full object-cover object-center',
  section: 'block max-h-[480px] w-full object-contain',
  card: 'h-full w-full object-cover object-center',
};

// A keyed child resets loading/error state whenever the stored image URL changes.
function ImageFrame({ src, alt, kind }: { src: string; alt: string; kind: CmsImageKind }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={frame[kind]}>
      {failed ? (
        <div role="img" aria-label={`${alt}: image unavailable`} className="flex h-full min-h-[120px] flex-col items-center justify-center gap-2 p-4 text-center text-[12px] text-slate-500">
          <ImageOff className="h-6 w-6" aria-hidden="true" />
          Image unavailable
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          className={imageClass[kind]}
          loading={kind === 'hero' ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export function CmsImage({ url, alt, kind }: { url?: string; alt: string; kind: CmsImageKind }) {
  const src = resolveMediaUrl(url?.trim());
  if (!src) return null;
  return <ImageFrame key={src} src={src} alt={alt} kind={kind} />;
}
