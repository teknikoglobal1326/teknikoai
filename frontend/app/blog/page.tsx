'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { apiRequest } from '@/services/api';
import { BlogMedia, blogDate, type BlogRecord } from '@/app/blog/BlogMedia';
import styles from '@/app/blog/Blog.module.css';

export default function BlogDetailPage({ params }: { params: { slug: string } }) {
  const [blog, setBlog] = useState<BlogRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState(false);

  // A new article starts below the navbar, not at the previous listing's scroll offset.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [params.slug]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setBlog(null);
    setError(false);
    apiRequest<BlogRecord>(`/blogs/${encodeURIComponent(params.slug)}`, { skipAuth: true, signal: controller.signal })
      .then((res) => { if (!controller.signal.aborted) setBlog(res.data || null); })
      .catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [params.slug, retry]);

  const date = blog ? blogDate(blog) : null;

  return (
    <PublicShell>
      <div className={styles.detailPage}>
        <nav aria-label="Article navigation" className={styles.breadcrumb}>
          <Link href="/blog" className={styles.backLink}><ArrowLeft size={17} aria-hidden="true" /> Back to articles</Link>
        </nav>

        {loading ? (
          <div className={styles.articleSkeleton} aria-busy="true" aria-label="Loading article">
            <span /><span /><div />
          </div>
        ) : !blog ? (
          <div className={styles.emptyState} role={error ? 'alert' : undefined}>
            <h1>{error ? 'Unable to load this article' : 'Article not found'}</h1>
            {error && <button className={styles.action} type="button" onClick={() => setRetry(v => v + 1)}>Try again</button>}
            <Link className={styles.readLink} href="/blog">Browse articles</Link>
          </div>
        ) : (
          <article className={styles.article}>
            <div className={styles.articleHeader}>
              {blog.category && <span className={styles.category}>{blog.category}</span>}
              <h1>{blog.title}</h1>
              {(blog.authorName || date) && (
                <div className={styles.articleMeta}>
                  {blog.authorName && <span><User size={17} aria-hidden="true" />{blog.authorName}</span>}
                  {date && <time dateTime={date.iso}><Calendar size={17} aria-hidden="true" />{date.label}</time>}
                </div>
              )}
            </div>

            <BlogMedia blog={blog} detail />

            <div className={styles.articleBody}>
              <div className={styles.articleText}>{blog.content}</div>
              {!!blog.tags?.length && (
                <div className={styles.tags} aria-label="Article topics">
                  {blog.tags.map((tag, index) => <span key={`${tag}-${index}`}>#{tag}</span>)}
                </div>
              )}
            </div>
            <div className={styles.articleBottom}>
              <Link href="/blog" className={styles.backLink}><ArrowLeft size={17} aria-hidden="true" /> Browse all articles</Link>
            </div>
          </article>
        )}
      </div>
    </PublicShell>
  );
}
