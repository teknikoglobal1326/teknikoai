'use client';

import { AdminCrudPage } from '@/components/admin/AdminCrudPage';

export default function AdminGalleryPage() {
  return (
    <AdminCrudPage
      title="Gallery Management"
      subtitle="Upload campus, computer lab, and workshop images or videos"
      endpoint="/gallery"
      defaultValues={{ mediaType: 'image', album: 'Computer Labs', order: 1, isActive: true }}
      fields={[
        { name: 'title', label: 'Media Title', type: 'text', required: true },
        { name: 'album', label: 'Album Name', type: 'text', required: true },
        {
          name: 'mediaType',
          label: 'Media Type',
          type: 'select',
          options: [
            { label: 'Image', value: 'image' },
            { label: 'Video', value: 'video' },
          ],
        },
        { name: 'url', label: 'Media File / URL', type: 'image', required: true },
        { name: 'caption', label: 'Caption', type: 'textarea' },
        { name: 'order', label: 'Display Order', type: 'number' },
        { name: 'isActive', label: 'Active', type: 'checkbox' },
      ]}
      columns={[
        { key: 'title', label: 'Title', render: (r) => <span className="font-semibold text-navy-900">{r.title}</span> },
        { key: 'album', label: 'Album' },
        { key: 'mediaType', label: 'Type' },
        { key: 'order', label: 'Order' },
        {
          key: 'isActive',
          label: 'Status',
          render: (r) => (
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
              {r.isActive ? 'Active' : 'Hidden'}
            </span>
          ),
        },
      ]}
    />
  );
}
