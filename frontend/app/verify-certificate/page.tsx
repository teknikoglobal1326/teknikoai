'use client';

import React, { useState } from 'react';
import { Award, CheckCircle2, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { apiRequest } from '@/services/api';

export default function VerifyCertificatePage() {
  const [certNo, setCertNo] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certNo.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await apiRequest(`/certificates/verify/${encodeURIComponent(certNo.trim())}`, { skipAuth: true });
      setResult(res.data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicShell>
      <section
        className="py-12 text-white"
        style={{ background: 'linear-gradient(120deg, var(--color-primary, #102f68) 0%, var(--color-accent, #155eef) 100%)' }}
      >
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <ShieldCheck className="mx-auto h-10 w-10 text-[#93b6ff]" />
          <h1 className="mt-3 text-[28px] font-bold sm:text-[32px]">Public Certificate Verification</h1>
          <p className="mt-2 text-[14px] text-blue-100">
            Verify the authenticity of any ApexTech Computer Institute certificate using its unique Certificate Number.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <form onSubmit={handleVerify} className="card flex gap-2 border-[#dce8ff] p-4">
          <input
            type="text"
            required
            placeholder="Enter Certificate No (e.g. CERT-2026-100001)"
            className="input-field"
            value={certNo}
            onChange={(e) => setCertNo(e.target.value)}
          />
          <button type="submit" disabled={loading} className="btn-primary shrink-0">
            <Search className="h-4 w-4" /> {loading ? 'Verifying...' : 'Verify'}
          </button>
        </form>

        {error && (
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-[14px] text-red-700">
            <ShieldAlert className="h-6 w-6 shrink-0" />
            <div>
              <div className="font-bold">Verification Failed</div>
              <div>{error}</div>
            </div>
          </div>
        )}

        {result && (
          <div className="card mt-6 border-emerald-200 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
                <span className="text-[18px] font-bold">Valid Certificate</span>
              </div>
              <span className={`rounded-full px-3 py-1 text-[12px] font-bold ${result.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {result.status}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 text-[14px] sm:grid-cols-2">
              <div><span className="text-slate-500">Certificate No:</span> <strong className="text-[#102f68]">{result.certificateNumber}</strong></div>
              <div><span className="text-slate-500">Student Name:</span> <strong className="text-[#102f68]">{result.studentName}</strong></div>
              <div><span className="text-slate-500">Course:</span> <strong className="text-[#102f68]">{result.courseName}</strong></div>
              <div><span className="text-slate-500">Grade:</span> <strong className="text-[#155eef]">{result.grade}</strong></div>
              <div><span className="text-slate-500">Completion Date:</span> <strong>{new Date(result.completionDate).toLocaleDateString('en-IN')}</strong></div>
              <div><span className="text-slate-500">Issued On:</span> <strong>{new Date(result.issueDate).toLocaleDateString('en-IN')}</strong></div>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-[#eef4ff] p-3 text-[12px] text-[#102f68]">
              <Award className="h-4 w-4 text-[#155eef]" />
              Officially issued and verified by ApexTech Computer Institute Registry.
            </div>
          </div>
        )}
      </div>
    </PublicShell>
  );
}
