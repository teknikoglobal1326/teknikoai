'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, FileUp, Send } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { apiRequest, uploadSingleFile } from '@/services/api';
import { Course } from '@/types';

function AdmissionFormContent() {
  const searchParams = useSearchParams();
  const initialCourse = searchParams.get('course') || '';

  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [form, setForm] = useState({
    studentName: '',
    email: '',
    phone: '',
    address: '',
    qualification: '',
    course: initialCourse,
    preferredBatch: '',
    courseMode: 'Offline' as 'Online' | 'Offline' | 'Hybrid',
    message: '',
  });
  const [documents, setDocuments] = useState<{ name: string; url: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<any | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      apiRequest<Course[]>('/courses?limit=50', { skipAuth: true }),
      apiRequest<any[]>('/batches?limit=50', { skipAuth: true }),
    ])
      .then(([cRes, bRes]) => {
        setCourses(cRes.data || []);
        setBatches(bRes.data || []);
      })
      .catch(() => {});
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await uploadSingleFile(file);
      setDocuments((prev) => [...prev, { name: file.name, url }]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest('/admissions', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({
          ...form,
          preferredBatch: form.preferredBatch || undefined,
          documents,
        }),
      });
      setSubmittedApp(res.data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section
        className="py-12 text-white"
        style={{ background: 'linear-gradient(120deg, var(--color-primary, #102f68) 0%, var(--color-accent, #155eef) 100%)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-[28px] font-bold sm:text-[32px]">Online Admission Application</h1>
          <p className="mt-2 max-w-2xl text-[14px] text-blue-100">
            Apply online to reserve your seat in our upcoming practical training batches.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {submittedApp ? (
          <div className="card p-8 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            <h2 className="mt-4 text-[22px] font-bold text-[#102f68] sm:text-[24px]">Application Submitted!</h2>
            <p className="mt-2 text-[14px] text-slate-600">
              Your Admission Application Number is{' '}
              <span className="font-bold text-[#155eef]">{submittedApp.applicationNumber}</span>.
            </p>
            <p className="mt-2 text-[12px] text-slate-500">
              Our admissions team will review your application and assign your Enrollment ID shortly.
            </p>
          </div>
        ) : (
          <div className="card p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-[14px] text-red-700">{error}</div>}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">Student Full Name *</label>
                  <input type="text" required className="input-field" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">Email Address *</label>
                  <input type="email" required className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">Phone Number *</label>
                  <input type="tel" required className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">Highest Qualification *</label>
                  <input type="text" required placeholder="e.g. 12th Pass / B.Tech / B.Com" className="input-field" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-700">Residential Address *</label>
                <input type="text" required className="input-field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">Select Course *</label>
                  <select required className="input-field" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>
                    <option value="">Choose Course</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">Preferred Batch</label>
                  <select className="input-field" value={form.preferredBatch} onChange={(e) => setForm({ ...form, preferredBatch: e.target.value })}>
                    <option value="">Any Available Batch</option>
                    {batches.map((b) => (
                      <option key={b._id} value={b._id}>{b.name} ({b.classTiming})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">Course Mode *</label>
                  <select className="input-field" value={form.courseMode} onChange={(e) => setForm({ ...form, courseMode: e.target.value as any })}>
                    <option value="Offline">Offline (Campus Lab)</option>
                    <option value="Online">Live Online</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-700">Upload ID / Marksheet Document (Optional)</label>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#93b6ff] bg-[#eef4ff]/60 px-4 py-3 text-[12px] font-medium text-[#102f68] hover:bg-[#eef4ff]">
                  <FileUp className="h-4 w-4 text-[#155eef]" />
                  <span>{uploading ? 'Uploading document...' : 'Click to upload PDF or Image'}</span>
                  <input type="file" accept="image/*,.pdf" className="hidden" onChange={handleFileUpload} />
                </label>
                {documents.length > 0 && (
                  <ul className="mt-2 space-y-1 text-[12px] text-emerald-700">
                    {documents.map((d, i) => <li key={i}>✓ {d.name} uploaded</li>)}
                  </ul>
                )}
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-700">Admission Message</label>
                <textarea rows={3} className="input-field" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                <Send className="h-4 w-4" /> {submitting ? 'Submitting Application...' : 'Submit Admission Form'}
              </button>
            </form>
          </div>
        )}
      </div>
    </>
  );
}

export default function AdmissionPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="p-16 text-center text-[14px] text-slate-500">Loading admission form...</div>}>
        <AdmissionFormContent />
      </Suspense>
    </PublicShell>
  );
}
