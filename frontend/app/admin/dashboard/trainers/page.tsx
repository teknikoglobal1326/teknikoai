'use client';

import { AdminCrudPage } from '@/components/admin/AdminCrudPage';

export default function AdminTrainersPage() {
  return (
    <AdminCrudPage
      title="Trainer / Faculty Management"
      subtitle="Manage trainer profiles, qualifications, skills, and public visibility"
      endpoint="/trainers"
      defaultValues={{ status: 'Active', designation: 'Technical Trainer' }}
      fields={[
        { name: 'name', label: 'Trainer Full Name', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'text', required: true },
        { name: 'phone', label: 'Phone', type: 'text', required: true },
        { name: 'designation', label: 'Designation', type: 'text' },
        { name: 'qualification', label: 'Qualification', type: 'text', required: true },
        { name: 'experience', label: 'Experience', type: 'text', required: true },
        { name: 'skills', label: 'Skills (comma separated)', type: 'tags' },
        { name: 'photo', label: 'Profile Photo', type: 'image' },
        { name: 'bio', label: 'Biography', type: 'textarea' },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { label: 'Active', value: 'Active' },
            { label: 'Inactive', value: 'Inactive' },
          ],
        },
      ]}
      columns={[
        { key: 'name', label: 'Trainer', render: (r) => <span className="font-semibold text-navy-900">{r.name}</span> },
        { key: 'designation', label: 'Designation' },
        { key: 'qualification', label: 'Qualification' },
        { key: 'experience', label: 'Experience' },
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
