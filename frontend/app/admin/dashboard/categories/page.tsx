'use client';

import { AdminCrudPage } from '@/components/admin/AdminCrudPage';

export default function AdminCategoriesPage() {
  return (
    <AdminCrudPage
      title="Category Management"
      subtitle="Add, edit, reorder, and activate/deactivate course categories"
      endpoint="/categories"
      defaultValues={{ isActive: true, order: 1, icon: 'Monitor' }}
      fields={[
        { name: 'name', label: 'Category Name', type: 'text', required: true },
        { name: 'slug', label: 'Slug (auto if blank)', type: 'text' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'icon', label: 'Lucide Icon Name', type: 'text', placeholder: 'Laptop, Code2, Cpu, ShieldCheck' },
        { name: 'image', label: 'Category Image', type: 'image' },
        { name: 'order', label: 'Display Order', type: 'number' },
        { name: 'isActive', label: 'Active (Visible on Public Site)', type: 'checkbox' },
      ]}
      columns={[
        { key: 'name', label: 'Category Name', render: (r) => <span className="font-semibold text-navy-900">{r.name}</span> },
        { key: 'slug', label: 'Slug' },
        { key: 'courseCount', label: 'Courses', render: (r) => <span>{r.courseCount ?? 0}</span> },
        { key: 'order', label: 'Order' },
        {
          key: 'isActive',
          label: 'Status',
          render: (r) => (
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
              {r.isActive ? 'Active' : 'Inactive'}
            </span>
          ),
        },
      ]}
    />
  );
}
