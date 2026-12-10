'use client';

import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { Course } from '@/types';

export function QuickEnquiryForm({
  courses = [],
  defaultCourseId = '',
  source = 'Website',
}: {
  courses?: Course[];
  defaultCourseId?: string;
  source?: string;
}) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    interestedCourse: defaultCourseId,
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      await apiRequest('/enquiries', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({
          ...form,
          interestedCourse: form.interestedCourse || undefined,
          source,
        }),
      });
      setSuccess('Thank you! Our academic counselor will contact you shortly.');
      setForm({ name: '', phone: '', email: '', interestedCourse: defaultCourseId, message: '' });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          type="text"
          required
          placeholder="Your Full Name *"
          className="input-field"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          type="tel"
          required
          placeholder="Phone / WhatsApp *"
          className="input-field"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          type="email"
          required
          placeholder="Email Address *"
          className="input-field"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        {courses.length > 0 && (
          <select
            className="input-field"
            value={form.interestedCourse}
            onChange={(e) => setForm({ ...form, interestedCourse: e.target.value })}
          >
            <option value="">Select Interested Course</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </div>
      <textarea
        rows={3}
        placeholder="Any questions about batch timings, syllabus, or fees?"
        className="input-field"
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
      />
      <button type="submit" disabled={submitting} className="btn-primary w-full">
        <Send className="h-4 w-4" />
        {submitting ? 'Submitting...' : 'Request Free Counseling'}
      </button>
    </form>
  );
}
