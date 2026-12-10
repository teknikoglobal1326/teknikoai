'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GraduationCap, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const PUBLIC_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || '/';
const STUDENT_LOGIN_URL = process.env.NEXT_PUBLIC_SITE_URL
  ? `${process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')}/student/login`
  : '/student/login';

export default function AdminLoginPage() {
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
      if (user.role === 'Student') {
        setError('Student accounts cannot access the Admin Panel. Use the Student Portal.');
        return;
      }
      router.push('/admin/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-12"
      style={{ background: 'linear-gradient(125deg, var(--color-primary, #102f68) 0%, var(--color-accent, #155eef) 100%)' }}
    >
      <div className="w-full max-w-md rounded-2xl border border-white/20 bg-white p-8 shadow-2xl">
        <div className="text-center">
          <div
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-sm"
            style={{ background: 'linear-gradient(135deg, #102f68, #155eef)' }}
          >
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-[28px] font-bold text-[#102f68] sm:text-[32px]">Admin Panel Login</h1>
          <p className="mt-1 text-[12px] text-slate-500">
            Sign in with Super Admin, Admin, Manager, Staff, or Trainer credentials
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-[12px] font-medium text-red-700">
              {error}
            </div>
          )}
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-700">Email Address</label>
            <input
              type="email"
              required
              placeholder="admin@apextech.edu"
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
            <Lock className="h-4 w-4" /> {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-[12px] text-slate-500">
          <Link href={PUBLIC_SITE_URL} className="flex items-center gap-1 hover:text-[#155eef]">
            <GraduationCap className="h-4 w-4" /> Public Website
          </Link>
          <Link href={STUDENT_LOGIN_URL} className="font-semibold text-[#155eef] hover:underline">
            Student Login →
          </Link>
        </div>
      </div>
    </div>
  );
}
