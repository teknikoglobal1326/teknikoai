'use client';

import React, { useState } from 'react';
import { resolveMediaUrl } from '@/services/api';

const colors = ['#176b87', '#4658a8', '#087c70', '#7652a3', '#a34d65', '#95601d'];

export function StudentAvatar({ name, photo, className = 'h-11 w-11' }: { name?: string; photo?: string; className?: string }) {
  const displayName = name?.trim() || '';
  const initial = Array.from(displayName)[0]?.toLocaleUpperCase() || '?';
  const hash = Array.from(displayName.toLocaleLowerCase()).reduce((value, char) => (Math.imul(value, 31) + (char.codePointAt(0) || 0)) >>> 0, 0);
  const src = resolveMediaUrl(photo);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  // Ignore the known demo portraits used by the original seed and fallback.
  const demoPhoto = /^https?:\/\/images\.unsplash\.com\/photo-(1507003211169-0a1dd7228f2d|1494790108377-be9c29b29330|1500648767791-00dcc994a43e)(?:[/?#]|$)/i.test(src);
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-2 ring-[#eef4ff] ${className}`} style={{ backgroundColor: colors[hash % colors.length], color: '#fff', fontSize: '20px', fontWeight: 600 }} aria-hidden="true">
      {initial}
      {src && !demoPhoto && failedSrc !== src && (
        <img src={src} alt="" className="absolute inset-0 h-full w-full rounded-full object-cover" onError={() => setFailedSrc(src)} />
      )}
    </span>
  );
}
