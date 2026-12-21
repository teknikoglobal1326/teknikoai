'use client';

import { useState } from 'react';
import { resolveMediaUrl } from '@/services/api';

export const TEKNIKOAI_LOGO = '/brand/teknikoai-logo.png';

/** Navbar and footer use exactly the same CMS logo and local brand fallback. */
export function BrandLogo({ logo, className }: { logo?: string | null; className?: string }) {
  const source = resolveMediaUrl(logo?.trim()).replace(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?=\/)/i, 'https://konnect.teknikoai.com');
  const [failed, setFailed] = useState<string | null>(null);
  const src = source && failed !== source ? source : TEKNIKOAI_LOGO;
  return (
    <img
      src={src}
      alt=""
      width={50}
      height={50}
      className={className}
      onError={() => {
        if (src !== TEKNIKOAI_LOGO) setFailed(src);
      }}
    />
  );
}
