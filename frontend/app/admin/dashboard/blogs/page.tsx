'use client';

import { AdminCrudPage } from '@/components/admin/AdminCrudPage';

export default function AdminBlogsPage() {
  return (
    <AdminCrudPage
      title="Blog Management"
      subtitle="Write, edit, and publish technical articles and career guides"
      endpoint="/blogs"
      defaultValues={{ category: 'Technology', status: 'Published', authorName: 'Editorial Team' }}
      fields={[
        { name: 'title', label: 'Article Title', type: 'text', required: true },
        { name: 'slug', label: 'URL Slug (auto if blank)', type: 'text' },
        { name: 'category', label: 'Category', type: 'text', required: true },
        { name: 'authorName', label: 'Author Name', type: 'text' },
        { name: 'featuredImage', label: 'Featured Image', type: 'image' },
        { name: 'excerpt', label: 'Short Excerpt', type: 'textarea' },
        { name: 'content', label: 'Article Content', type: 'textarea', required: true },
        { name: 'tags', label: 'Tags (comma separated)', type: 'tags' },
        { name: 'seoTitle', label: 'SEO Title', type: 'text' },
        { name: 'seoDescription', label: 'SEO Description', type: 'textarea' },
        {
          name: 'status',
          label: 'Publish Status',
          type: 'select',
          options: [
            { label: 'Published', value: 'Published' },
            { label: 'Draft', value: 'Draft' },
          ],
        },
      ]}
      columns={[
        { key: 'title', label: 'Title', render: (r) => <span className="font-semibold text-navy-900">{r.title}</span> },
        { key: 'category', label: 'Category' },
        { key: 'authorName', label: 'Author' },
        {
          key: 'status',
          label: 'Status',
          render: (r) => (
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.status === 'Published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
              {r.status}
            </span>
          ),
        },
      ]}
    />
  );
}
