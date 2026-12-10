'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckSquare,
  CreditCard,
  Download,
  GraduationCap,
  LogOut,
  Save,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest, downloadAuthorizedFile } from '@/services/api';

export default function StudentDashboardPage() {
  const { user, loading: authLoading, logout, refreshUser } = useAuth();
  const router = useRouter();
  const [portal, setPortal] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'overview' | 'attendance' | 'fees' | 'certificates' | 'profile'>('overview');
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', address: '', qualification: '' });
  const [msg, setMsg] = useState('');

  const loadPortal = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/students/portal/me');
      setPortal(res.data);
      if (res.data?.student) {
        setProfileForm({
          name: res.data.student.fullName || '',
          phone: res.data.student.phone || '',
          address: res.data.student.address || '',
          qualification: res.data.student.qualification || '',
        });
      }
    } catch {
      // handled by auth redirect if unauthorized
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace('/student/login');
        return;
      }
      if (user.role !== 'Student') {
        router.replace('/admin/dashboard');
        return;
      }
      loadPortal();
    }
  }, [user, authLoading, router, loadPortal]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    await apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileForm),
    });
    await refreshUser();
    await loadPortal();
    setMsg('Profile updated successfully!');
  };

  if (authLoading || loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f8ff] text-[14px] text-[#102f68]">
        Loading Student Portal...
      </div>
    );
  }

  const student = portal?.student;
  const fees = portal?.fees || [];
  const payments = portal?.payments || [];
  const attendance = portal?.attendance || [];
  const attStats = portal?.attendanceStats || { total: 0, present: 0, absent: 0, leave: 0, percentage: 0 };
  const certificates = portal?.certificates || [];
  const notifications = portal?.notifications || [];

  return (
    <div className="min-h-screen bg-[#f5f8ff]">
      <header
        className="border-b border-white/15 text-white shadow-sm"
        style={{ background: 'linear-gradient(120deg, var(--color-primary, #102f68) 0%, var(--color-accent, #155eef) 100%)' }}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-white">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-[28px] font-bold leading-tight text-white">Student Learning Portal</h1>
              <div className="text-[12px] text-blue-100">
                {user.name} {student?.enrollmentId ? `• ${student.enrollmentId}` : ''}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/courses" className="rounded-lg bg-white/15 px-3.5 py-2 text-[14px] font-semibold transition hover:bg-white/25">
              Browse Courses
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push('/student/login');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-[14px] font-semibold text-[#102f68] transition hover:bg-[#eef4ff]"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Overview & Schedule', icon: BookOpen },
            { id: 'attendance', label: 'Attendance', icon: CheckSquare },
            { id: 'fees', label: 'Fees & Receipts', icon: CreditCard },
            { id: 'certificates', label: 'Certificates', icon: Award },
            { id: 'profile', label: 'My Profile', icon: UserIcon },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as any)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[14px] font-semibold transition ${
                  tab === t.id
                    ? 'bg-[#155eef] text-white shadow-sm'
                    : 'border border-[#dce8ff] bg-white text-[#102f68] hover:bg-[#eef4ff]'
                }`}
              >
                <Icon className="h-4 w-4" /> {t.label}
              </button>
            );
          })}
        </div>

        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="card border-[#dce8ff] p-5">
                <div className="text-[12px] font-medium text-slate-500">Enrolled Course</div>
                <div className="mt-1 text-[16px] font-bold text-[#102f68]">{student?.course?.name || 'Not Assigned Yet'}</div>
              </div>
              <div className="card border-[#dce8ff] p-5">
                <div className="text-[12px] font-medium text-slate-500">Assigned Batch</div>
                <div className="mt-1 text-[16px] font-bold text-[#102f68]">{student?.batch?.name || 'Pending Batch'}</div>
                {student?.batch && <div className="text-[12px] font-semibold text-[#155eef]">{student.batch.code}</div>}
              </div>
              <div className="card border-[#dce8ff] p-5">
                <div className="text-[12px] font-medium text-slate-500">Attendance Percentage</div>
                <div className="mt-1 text-[24px] font-extrabold text-emerald-700">{attStats.percentage}%</div>
                <div className="text-[12px] text-slate-500">{attStats.present} / {attStats.total} classes</div>
              </div>
              <div className="card border-[#dce8ff] p-5">
                <div className="text-[12px] font-medium text-slate-500">Remaining Fee Balance</div>
                <div className="mt-1 text-[24px] font-extrabold text-[#155eef]">
                  ₹{fees.reduce((acc: number, f: any) => acc + (f.remainingBalance || 0), 0).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="card border-[#dce8ff] p-5">
                <h2 className="flex items-center gap-2 text-[22px] font-bold text-[#102f68]">
                  <Calendar className="h-5 w-5 text-[#155eef]" /> Class Schedule & Trainer
                </h2>
                {student?.batch ? (
                  <div className="mt-4 space-y-2 text-[14px] text-slate-700">
                    <p><strong>Batch:</strong> {student.batch.name} ({student.batch.code})</p>
                    <p><strong>Timing:</strong> {student.batch.classTiming}</p>
                    <p><strong>Days:</strong> {(student.batch.weekdays || []).join(', ')}</p>
                    <p><strong>Room / Mode:</strong> {student.batch.room} ({student.batch.mode})</p>
                    {student.batch.trainer && (
                      <p><strong>Trainer:</strong> {student.batch.trainer.name} ({student.batch.trainer.email})</p>
                    )}
                  </div>
                ) : (
                  <p className="mt-4 text-[14px] text-slate-500">No batch assigned yet. Submit an admission application or contact administration.</p>
                )}
              </div>

              <div className="card border-[#dce8ff] p-5">
                <h2 className="flex items-center gap-2 text-[22px] font-bold text-[#102f68]">
                  <Bell className="h-5 w-5 text-[#155eef]" /> Announcements & Notifications
                </h2>
                <div className="mt-4 space-y-3">
                  {notifications.length === 0 ? (
                    <p className="text-[14px] text-slate-500">No announcements right now.</p>
                  ) : (
                    notifications.map((n: any) => (
                      <div key={n._id} className="rounded-lg border border-[#dce8ff] bg-[#f5f8ff] p-3">
                        <div className="text-[14px] font-bold text-[#102f68]">{n.title}</div>
                        <p className="mt-1 text-[14px] text-slate-600">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'attendance' && (
          <div className="card border-[#dce8ff] p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">My Attendance Record</h2>
              <div className="flex gap-3 text-[12px] font-semibold">
                <span className="rounded bg-emerald-50 px-2.5 py-1 text-emerald-700">Present: {attStats.present}</span>
                <span className="rounded bg-red-50 px-2.5 py-1 text-red-700">Absent: {attStats.absent}</span>
                <span className="rounded bg-amber-50 px-2.5 py-1 text-amber-700">Leave: {attStats.leave}</span>
              </div>
            </div>
            {attendance.length === 0 ? (
              <p className="py-8 text-center text-[14px] text-slate-500">No attendance marked yet.</p>
            ) : (
              <div className="divide-y text-[14px]">
                {attendance.map((a: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between py-3">
                    <span>{new Date(a.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
                    <span className={`rounded-full px-3 py-0.5 text-[12px] font-semibold ${
                      a.status === 'Present' ? 'bg-emerald-50 text-emerald-700' : a.status === 'Leave' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                    }`}>
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'fees' && (
          <div className="space-y-6">
            <div className="card border-[#dce8ff] p-6">
              <h2 className="mb-4 text-[22px] font-bold text-[#102f68]">Fee Summary</h2>
              {fees.length === 0 ? (
                <p className="text-[14px] text-slate-500">No fee records linked to your account yet.</p>
              ) : (
                <div className="space-y-3">
                  {fees.map((f: any) => (
                    <div key={f._id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#dce8ff] p-4 text-[14px]">
                      <div>
                        <div className="font-bold text-[#102f68]">{f.course?.name}</div>
                        <div className="text-[12px] text-slate-500">Total Payable: ₹{f.totalPayable?.toLocaleString('en-IN')}</div>
                      </div>
                      <div className="flex gap-6 text-[12px]">
                        <div>Paid: <strong className="text-emerald-700">₹{f.paidAmount?.toLocaleString('en-IN')}</strong></div>
                        <div>Balance: <strong className="text-red-600">₹{f.remainingBalance?.toLocaleString('en-IN')}</strong></div>
                        <span className="rounded-full bg-[#eef4ff] px-2.5 py-0.5 font-semibold text-[#102f68]">{f.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card border-[#dce8ff] p-6">
              <h2 className="mb-4 text-[22px] font-bold text-[#102f68]">Payment History & Downloadable Receipts</h2>
              {payments.length === 0 ? (
                <p className="text-[14px] text-slate-500">No payments recorded yet.</p>
              ) : (
                <div className="divide-y text-[14px]">
                  {payments.map((p: any) => (
                    <div key={p._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div>
                        <div className="font-bold text-[#102f68]">{p.receiptNumber}</div>
                        <div className="text-[12px] text-slate-500">{p.paymentMode} • {new Date(p.paymentDate).toLocaleDateString('en-IN')}</div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-bold text-emerald-700">₹{p.amount?.toLocaleString('en-IN')}</span>
                        <button
                          type="button"
                          onClick={() => downloadAuthorizedFile(`/payments/${p._id}/receipt`, `receipt-${p.receiptNumber}.pdf`)}
                          className="btn-outline py-1.5"
                        >
                          <Download className="h-4 w-4" /> Download Receipt
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'certificates' && (
          <div className="card border-[#dce8ff] p-6">
            <h2 className="mb-4 text-[22px] font-bold text-[#102f68]">My Earned Certificates</h2>
            {certificates.length === 0 ? (
              <p className="py-8 text-center text-[14px] text-slate-500">No certificates issued yet.</p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {certificates.map((c: any) => (
                  <div key={c._id} className="rounded-xl border border-[#dce8ff] p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-bold text-[#155eef]">{c.certificateNumber}</span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[12px] font-semibold text-emerald-700">Grade: {c.grade}</span>
                    </div>
                    <h3 className="mt-2 text-[16px] font-bold text-[#102f68]">{c.courseName}</h3>
                    <p className="mt-1 text-[12px] text-slate-500">Issued: {new Date(c.issueDate).toLocaleDateString('en-IN')}</p>
                    <button
                      type="button"
                      onClick={() => downloadAuthorizedFile(`/certificates/${c._id}/pdf`, `certificate-${c.certificateNumber}.pdf`)}
                      className="btn-primary mt-4 py-2"
                    >
                      <Download className="h-4 w-4" /> Download Certificate PDF
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="card max-w-xl space-y-4 border-[#dce8ff] p-6">
            <h2 className="text-[22px] font-bold text-[#102f68]">Update Student Profile</h2>
            {msg && <div className="rounded bg-emerald-50 p-3 text-[12px] text-emerald-800">{msg}</div>}
            <div>
              <label className="mb-1 block text-[12px] font-semibold">Full Name</label>
              <input type="text" required className="input-field" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold">Phone</label>
              <input type="tel" required className="input-field" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold">Qualification</label>
              <input type="text" className="input-field" value={profileForm.qualification} onChange={(e) => setProfileForm({ ...profileForm, qualification: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold">Address</label>
              <input type="text" className="input-field" value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary"><Save className="h-4 w-4" /> Save Profile</button>
          </form>
        )}
      </div>
    </div>
  );
}
