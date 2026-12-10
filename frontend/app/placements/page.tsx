'use client';

import React, { useEffect, useState } from 'react';
import { Award, Briefcase, CheckCircle2, MapPin } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { apiRequest } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

export default function PlacementsPage() {
  const { user } = useAuth();
  const [placements, setPlacements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    apiRequest<any[]>('/placements', { skipAuth: true })
      .then((res) => setPlacements(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleApply = async (id: string) => {
    setFeedback('');
    try {
      await apiRequest(`/placements/${id}/apply`, { method: 'POST' });
      setFeedback('Application submitted to our Placement Cell!');
    } catch (err) {
      setFeedback((err as Error).message);
    }
  };

  const placedAll = placements.flatMap((p) =>
    (p.placedStudents || []).map((ps: any) => ({ ...ps, companyName: p.companyName }))
  );

  return (
    <PublicShell>
      <section
        className="py-12 text-white"
        style={{ background: 'linear-gradient(120deg, var(--color-primary, #102f68) 0%, var(--color-accent, #155eef) 100%)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-[28px] font-bold sm:text-[32px]">Placement Assistance & Hiring Partners</h1>
          <p className="mt-2 max-w-2xl text-[14px] text-blue-100">
            Dedicated resume workshops, mock technical interviews, and direct referrals to 180+ hiring companies.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {feedback && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] font-medium text-emerald-800">
            {feedback}
          </div>
        )}

        <div>
          <h2 className="text-[22px] font-bold text-[#102f68] sm:text-[24px]">Active Job Opportunities</h2>
          {loading ? (
            <div className="mt-6 h-48 animate-pulse rounded-xl bg-slate-200" />
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {placements.map((p) => (
                <div key={p._id} className="card flex flex-col justify-between p-6 hover:border-[#155eef]/40 hover:shadow-md">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[12px] font-bold uppercase text-[#155eef]">
                        <Briefcase className="h-4 w-4" /> {p.companyName}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${p.status === 'Open' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {p.status}
                      </span>
                    </div>
                    <h3 className="mt-2 text-[16px] font-bold text-[#102f68]">{p.jobTitle}</h3>
                    <p className="mt-2 text-[14px] text-slate-600">{p.jobDescription}</p>
                    <div className="mt-3 space-y-1 text-[12px] text-slate-500">
                      <p><strong>Eligibility:</strong> {p.eligibility}</p>
                      <p><strong>Package:</strong> {p.salaryDetails}</p>
                      <p className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-[#155eef]" /> {p.location}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-[12px] text-slate-500">
                      {p.deadline ? `Apply by ${new Date(p.deadline).toLocaleDateString('en-IN')}` : 'Rolling Applications'}
                    </span>
                    {user?.role === 'Student' && p.status === 'Open' ? (
                      <button type="button" onClick={() => handleApply(p._id)} className="btn-primary py-2">
                        Apply Now
                      </button>
                    ) : (
                      <span className="text-[12px] font-medium text-[#102f68]">Student Portal login required to apply</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {placedAll.length > 0 && (
          <div>
            <h2 className="text-[22px] font-bold text-[#102f68] sm:text-[24px]">Recently Placed Graduates</h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {placedAll.map((ps, idx) => (
                <div key={idx} className="card p-5 hover:border-[#155eef]/40">
                  <div className="flex items-center gap-2 text-[#155eef]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-[12px] font-bold uppercase">{ps.companyName}</span>
                  </div>
                  <h3 className="mt-2 text-[16px] font-bold text-[#102f68]">{ps.studentName}</h3>
                  <p className="text-[12px] font-semibold text-[#155eef]">{ps.role} {ps.package ? `• ${ps.package}` : ''}</p>
                  {ps.testimonial && <p className="mt-2 text-[14px] text-slate-600">&ldquo;{ps.testimonial}&rdquo;</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="card flex items-center gap-4 border-[#dce8ff] bg-[#f5f8ff] p-6">
          <Award className="h-10 w-10 shrink-0 text-[#155eef]" />
          <div>
            <h3 className="text-[18px] font-bold text-[#102f68]">Are you an Employer Looking to Hire Skilled Talent?</h3>
            <p className="text-[14px] text-slate-600">Partner with ApexTech Placement Cell to hire pre-screened developers, analysts, and designers at zero hiring fee.</p>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
