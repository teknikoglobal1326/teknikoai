'use client';

import { AdminCrudPage } from '@/components/admin/AdminCrudPage';

export default function AdminTestimonialsPage() {
  return (
    <AdminCrudPage
      title="Testimonials Management"
      subtitle="Manage student reviews, ratings, and featured success stories"
      endpoint="/testimonials"
      defaultValues={{ rating: 5, isFeatured: true, isActive: true, order: 1 }}
      fields={[
        { name: 'studentName', label: 'Student Name', type: 'text', required: true },
        { name: 'studentPhoto', label: 'Student Photo', type: 'image' },
        { name: 'courseName', label: 'Course Name', type: 'text' },
        { name: 'designation', label: 'Designation / Role', type: 'text' },
        { name: 'company', label: 'Company', type: 'text' },
        { name: 'rating', label: 'Rating (1-5)', type: 'number', required: true },
        { name: 'quote', label: 'Testimonial Quote', type: 'textarea', required: true },
        { name: 'order', label: 'Order', type: 'number' },
        { name: 'isFeatured', label: 'Featured on Homepage', type: 'checkbox' },
        { name: 'isActive', label: 'Active', type: 'checkbox' },
      ]}
      columns={[
        { key: 'studentName', label: 'Student', render: (r) => <span className="font-semibold text-navy-900">{r.studentName}</span> },
        { key: 'courseName', label: 'Course' },
        { key: 'company', label: 'Company' },
        { key: 'rating', label: 'Rating', render: (r) => <span>{r.rating}/5</span> },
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
