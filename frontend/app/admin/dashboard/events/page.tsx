'use client';

import { AdminCrudPage } from '@/components/admin/AdminCrudPage';

export default function AdminEventsPage() {
  return (
    <AdminCrudPage
      title="Events & Workshops Management"
      subtitle="Create and manage upcoming seminars, workshops, and hiring drives"
      endpoint="/events"
      defaultValues={{ category: 'Workshop', status: 'Active', registrationLink: '/admission' }}
      fields={[
        { name: 'title', label: 'Event Title', type: 'text', required: true },
        { name: 'slug', label: 'Slug (auto if blank)', type: 'text' },
        { name: 'category', label: 'Category', type: 'text' },
        { name: 'eventDate', label: 'Event Date', type: 'date', required: true },
        { name: 'venue', label: 'Venue / Online Link', type: 'text', required: true },
        { name: 'image', label: 'Event Banner Image', type: 'image' },
        { name: 'registrationLink', label: 'Registration URL', type: 'text' },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { label: 'Active', value: 'Active' },
            { label: 'Completed', value: 'Completed' },
            { label: 'Cancelled', value: 'Cancelled' },
          ],
        },
      ]}
      columns={[
        { key: 'title', label: 'Event Title', render: (r) => <span className="font-semibold text-navy-900">{r.title}</span> },
        { key: 'eventDate', label: 'Date', render: (r) => <span>{new Date(r.eventDate).toLocaleDateString('en-IN')}</span> },
        { key: 'venue', label: 'Venue' },
        {
          key: 'status',
          label: 'Status',
          render: (r) => (
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
              {r.status}
            </span>
          ),
        },
      ]}
    />
  );
}
