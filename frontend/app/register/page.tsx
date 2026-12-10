'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GraduationCap, UserPlus } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { useAuth } from '@/context/AuthContext';

export default function StudentRegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    qualification: '',
    address: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await register(form);
      router.push('/student/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicShell>
      <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="card border-[#dce8ff] p-8 shadow-md">
          <div className="text-center">
            <div
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ background: 'linear-gradient(135deg, #102f68, #155eef)' }}
            >
              <GraduationCap className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-[28px] font-bold text-[#102f68] sm:text-[32px]">Student Registration</h1>
            <p className="mt-1 text-[14px] text-slate-600">Create your Student Portal account to track courses, attendance, and certificates.</p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-[14px] text-red-700">{error}</div>}
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-700">Full Name *</label>
              <input type="text" required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-700">Email Address *</label>
                <input type="email" required className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-700">Phone Number *</label>
                <input type="tel" required className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-700">Password (min 6 chars) *</label>
                <input type="password" required minLength={6} className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-700">Qualification</label>
                <input type="text" placeholder="e.g. BCA / 12th Pass" className="input-field" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-700">Address</label>
              <input type="text" className="input-field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <UserPlus className="h-4 w-4" /> {submitting ? 'Creating Account...' : 'Create Student Account'}
            </button>
          </form>

          <p className="mt-5 text-center text-[12px] text-slate-600">
            Already registered? <Link href="/student/login" className="font-semibold text-[#155eef] hover:underline">Sign in to Student Portal</Link>
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
