'use client';

import { AdminCrudPage } from '@/components/admin/AdminCrudPage';

export default function AdminMessagesPage() {
  return (
    <AdminCrudPage
      title="Contact Messages"
      subtitle="Review and respond to public Contact Us submissions"
      endpoint="/contact"
      allowCreate={false}
      fields={[
        { name: 'name', label: 'Sender Name', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'text', required: true },
        { name: 'phone', label: 'Phone', type: 'text' },
        { name: 'subject', label: 'Subject', type: 'text', required: true },
        { name: 'message', label: 'Message', type: 'textarea', required: true },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { label: 'New', value: 'New' },
            { label: 'Read', value: 'Read' },
            { label: 'Replied', value: 'Replied' },
            { label: 'Archived', value: 'Archived' },
          ],
        },
        { name: 'replyNotes', label: 'Internal Reply Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'name', label: 'Sender', render: (r) => <span className="font-semibold text-navy-900">{r.name}</span> },
        { key: 'email', label: 'Email' },
        { key: 'subject', label: 'Subject' },
        {
          key: 'status',
          label: 'Status',
          render: (r) => (
            <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-800">{r.status}</span>
          ),
        },
      ]}
    />
  );
}
