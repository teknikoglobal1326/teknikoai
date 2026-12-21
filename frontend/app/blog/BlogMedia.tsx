'use client';

import { useState } from 'react';
import { FileText } from 'lucide-react';
import { resolveMediaUrl } from '@/services/api';
import styles from '@/app/blog/Blog.module.css';

export type BlogRecord = {
  _id: string;
  slug: string;
  title: string;
  featuredImage?: string;
  excerpt?: string;
  content?: string;
  category?: string;
  tags?: string[];
  authorName?: string;
  publishedAt?: string;
  createdAt?: string;
};

export function blogDate(blog: BlogRecord) {
  const value = blog.publishedAt || blog.createdAt;
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return {
    iso: date.toISOString(),
    label: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
  };
}

export function BlogMedia({ blog, detail = false }: { blog: BlogRecord; detail?: boolean }) {
  const url = resolveMediaUrl(blog.featuredImage);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const valid = !!url && failedUrl !== url;

  // Do not show a broken image or a large empty hero on the article page.
  if (detail && !valid) return null;

  return (
    <div className={detail ? styles.articleImage : styles.cardImage}>
      {valid ? (
        <img
          src={url}
          alt={blog.title}
          loading={detail ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <div className={styles.imageFallback} aria-hidden="true"><FileText size={34} strokeWidth={1.4} /></div>
      )}
    </div>
  );
}
