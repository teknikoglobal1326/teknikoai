'use client';

import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { validImageStyle, type LegacyImageStyle } from '@/types/visualDesign';
import { resolveMediaUrl } from '@/services/api';

export type CmsImageKind = 'hero' | 'section' | 'card';

const frame: Record<CmsImageKind, string> = {
  hero: 'overflow-hidden rounded-2xl',
  section: 'overflow-hidden rounded-xl bg-slate-100',
  card: 'aspect-video overflow-hidden bg-slate-100',
};
const imageClass: Record<CmsImageKind, string> = {
  hero: 'block w-full h-auto object-contain object-center',
  section: 'block max-h-[480px] w-full object-contain',
  card: 'h-full w-full object-cover object-center',
};

// A keyed child resets loading/error state whenever the stored image URL changes.
function ImageFrame({ src, alt, kind, layout }: { src: string; alt: string; kind: CmsImageKind; layout?: LegacyImageStyle }) {
  const [failed, setFailed] = useState(false);
  const custom = validImageStyle(layout) ? layout : undefined;
  const height = custom?.height;
  const fixed = typeof height === 'number';
  const auto = height === 'auto';
  const frameStyle: React.CSSProperties | undefined = custom ? {
    width: `${custom.width}${custom.unit}`, maxWidth: '100%',
    ...(custom.radius !== undefined ? { borderRadius: custom.radius } : {}),
    ...(custom.borderWidth !== undefined ? { borderWidth: custom.borderWidth, borderStyle: custom.borderStyle || 'solid', borderColor: custom.borderColor || '#67e8f9', boxSizing: 'border-box' } : {}),
    ...(custom.shadow !== undefined ? { boxShadow: custom.shadow === 'glow' ? '0 0 20px rgba(34,211,238,.45)' : custom.shadow === 'soft' ? '0 8px 24px rgba(0,0,0,.25)' : 'none' } : {}),
    marginLeft: custom.align === 'left' ? 0 : 'auto', marginRight: custom.align === 'right' ? 0 : 'auto',
    ...(fixed || auto ? { aspectRatio: 'auto', height: fixed ? height : 'auto' } : {}),
  } : kind === 'hero' ? {width:'100%',maxWidth:760,margin:'0 auto'} : undefined;
  const imgStyle: React.CSSProperties | undefined = custom ? {
    ...(fixed || auto ? { height: fixed ? '100%' : 'auto', maxHeight: 'none', width: '100%' } : kind === 'hero' ? {maxHeight:380} : {}),
    objectFit: custom.fit === 'default' ? (fixed ? (kind === 'section' ? 'contain' : 'cover') : undefined) : custom.fit,
    objectPosition: custom.position,
  } : kind === 'hero' ? {maxHeight:380,objectFit:'contain'} : undefined;
  return (
    <div className={frame[kind]} style={frameStyle} data-cms-image-layout={custom ? 'custom' : undefined}>
      {failed ? (
        <div role="img" aria-label={`${alt}: image unavailable`} className="flex h-full min-h-[120px] flex-col items-center justify-center gap-2 p-4 text-center text-[12px] text-slate-500">
          <ImageOff className="h-6 w-6" aria-hidden="true" />
          Image unavailable
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          className={imageClass[kind]} style={imgStyle}
          loading={kind === 'hero' ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export function CmsImage({ url, alt, kind, layout }: { url?: string; alt: string; kind: CmsImageKind; layout?: LegacyImageStyle }) {
  const src = resolveMediaUrl(url?.trim());
  if (!src) return null;
  const extra = validImageStyle(layout) ? (layout.gallery || []).map(u=>resolveMediaUrl(u)).filter(Boolean) : [];
  if (!extra.length) return <ImageFrame key={src} src={src} alt={alt} kind={kind} layout={layout} />;
  return <div style={{display:'flex',flexDirection:layout?.direction==='vertical'?'column':'row',flexWrap:'wrap',gap:layout?.gap??16,alignItems:'flex-start',justifyContent:layout?.align==='left'?'flex-start':layout?.align==='right'?'flex-end':'center'}}>{[src,...extra].map((url,i)=><div key={`${url}-${i}`} style={{minWidth:0,flex:layout?.direction==='vertical'?'0 0 auto':'1 1 240px',width:layout?.direction==='vertical'?'100%':undefined}}><ImageFrame src={url!} alt={`${alt} ${i+1}`} kind={kind} layout={layout}/></div>)}</div>;
}
