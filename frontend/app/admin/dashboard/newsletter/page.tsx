'use client';

import { AdminCrudPage } from '@/components/admin/AdminCrudPage';

export default function AdminNewsletterPage() {
  return (
    <AdminCrudPage
      title="Newsletter Subscribers"
      subtitle="Manage email subscribers for batch alerts and workshops"
      endpoint="/newsletter"
      allowCreate={false}
      fields={[
        { name: 'email', label: 'Subscriber Email', type: 'text', required: true },
        { name: 'name', label: 'Name', type: 'text' },
        { name: 'isSubscribed', label: 'Subscribed', type: 'checkbox' },
      ]}
      columns={[
        { key: 'email', label: 'Email', render: (r) => <span className="font-semibold text-navy-900">{r.email}</span> },
        { key: 'name', label: 'Name' },
        {
          key: 'subscribedAt',
          label: 'Subscribed On',
          render: (r) => <span>{new Date(r.subscribedAt || r.createdAt).toLocaleDateString('en-IN')}</span>,
        },
        {
          key: 'isSubscribed',
          label: 'Status',
          render: (r) => (
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.isSubscribed ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
              {r.isSubscribed ? 'Subscribed' : 'Unsubscribed'}
            </span>
          ),
        },
      ]}
    />
  );
}
