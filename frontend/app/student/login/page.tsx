'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GraduationCap, Lock } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { useAuth } from '@/context/AuthContext';

export default function StudentLoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const user = await login(email, password);
      if (user.role !== 'Student') {
        router.push('/admin/dashboard');
        return;
      }
      router.push('/student/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicShell>
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="card border-[#dce8ff] p-8 shadow-md">
          <div className="text-center">
            <div
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ background: 'linear-gradient(135deg, #102f68, #155eef)' }}
            >
              <GraduationCap className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-[28px] font-bold text-[#102f68] sm:text-[32px]">Student Portal Login</h1>
            <p className="mt-1 text-[12px] text-slate-500">
              Access your courses, class schedule, attendance, fee receipts, and certificates
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-[12px] text-red-700">{error}</div>}
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-700">Student Email</label>
              <input
                type="email"
                required
                placeholder="student@apextech.edu"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-700">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <Lock className="h-4 w-4" /> {submitting ? 'Signing in...' : 'Sign In to Portal'}
            </button>
          </form>

          <p className="mt-5 text-center text-[12px] text-slate-600">
            New student? <Link href="/register" className="font-semibold text-[#155eef] hover:underline">Register Here</Link>
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
