'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  BookOpen,
  Calendar,
  CreditCard,
  GraduationCap,
  PhoneCall,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest } from '@/services/api';

function MiniBarChart({
  title,
  items,
  color = '#155eef',
  prefix = '',
}: {
  title: string;
  items: { label: string; value: number }[];
  color?: string;
  prefix?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="card border-[#dce8ff] p-5">
      <h3 className="text-[16px] font-bold text-[#102f68]">{title}</h3>
      {items.length === 0 ? (
        <p className="py-10 text-center text-[14px] text-slate-400">No data recorded yet</p>
      ) : (
        <div className="mt-4 flex h-44 items-end gap-3">
          {items.map((item) => {
            const pct = Math.max(8, Math.round((item.value / max) * 100));
            return (
              <div key={item.label} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-[12px] font-bold text-slate-700">
                  {prefix}{item.value.toLocaleString('en-IN')}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className="w-full max-w-[40px] rounded-t-md transition-all"
                    style={{ height: `${pct}%`, backgroundColor: color }}
                  />
                </div>
                <span className="truncate text-[12px] font-medium text-slate-500">{item.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/dashboard')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const kpis = data?.kpis || {};

  const kpiCards = [
    { label: 'Total Students', value: kpis.totalStudents ?? 0, icon: GraduationCap, color: 'text-[#102f68] bg-[#eef4ff]' },
    { label: 'Active Students', value: kpis.activeStudents ?? 0, icon: Users, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Total Courses', value: kpis.totalCourses ?? 0, icon: BookOpen, color: 'text-[#155eef] bg-[#eef4ff]' },
    { label: 'Total Trainers', value: kpis.totalTrainers ?? 0, icon: UserCheck, color: 'text-[#102f68] bg-[#dce8ff]' },
    { label: 'Total Admissions', value: kpis.totalAdmissions ?? 0, icon: UserPlus, color: 'text-[#155eef] bg-[#eef4ff]' },
    { label: 'Pending Admissions', value: kpis.pendingAdmissions ?? 0, icon: Activity, color: 'text-amber-700 bg-amber-50' },
    { label: 'Total Enquiries', value: kpis.totalEnquiries ?? 0, icon: PhoneCall, color: 'text-[#155eef] bg-[#eef4ff]' },
    { label: "Today's Enquiries", value: kpis.todaysEnquiries ?? 0, icon: TrendingUp, color: 'text-[#102f68] bg-[#dce8ff]' },
    { label: 'Total Revenue', value: `₹${(kpis.totalRevenue ?? 0).toLocaleString('en-IN')}`, icon: CreditCard, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Pending Fees', value: `₹${(kpis.pendingFees ?? 0).toLocaleString('en-IN')}`, icon: CreditCard, color: 'text-red-700 bg-red-50' },
    { label: 'Active/Upcoming Batches', value: kpis.upcomingBatchesCount ?? 0, icon: Calendar, color: 'text-[#102f68] bg-[#eef4ff]' },
    { label: 'Enquiry Conversion', value: `${kpis.enquiryConversionRate ?? 0}%`, icon: TrendingUp, color: 'text-[#155eef] bg-[#eef4ff]' },
  ];

  return (
    <AdminShell title="Dashboard Overview" subtitle="Real-time institute metrics & MongoDB analytics">
      {loading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-white" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {kpiCards.map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className="card flex items-center justify-between border-[#dce8ff] p-4 hover:border-[#155eef]/40">
                  <div>
                    <div className="text-[12px] font-medium text-slate-500">{k.label}</div>
                    <div className="mt-1 text-[22px] font-extrabold text-[#102f68]">{k.value}</div>
                  </div>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${k.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <MiniBarChart
              title="Monthly Student Registrations"
              items={data?.charts?.monthlyRegistrations || []}
              color="#102f68"
            />
            <MiniBarChart
              title="Monthly Revenue Collected (INR)"
              items={data?.charts?.monthlyRevenue || []}
              color="#155eef"
              prefix="₹"
            />
            <MiniBarChart
              title="Monthly Admission Applications"
              items={data?.charts?.monthlyAdmissions || []}
              color="#356df8"
            />
            <div className="card border-[#dce8ff] p-5">
              <h3 className="text-[16px] font-bold text-[#102f68]">Course-wise Student Distribution</h3>
              <div className="mt-4 space-y-3">
                {(data?.charts?.courseDistribution || []).length === 0 ? (
                  <p className="py-8 text-center text-[14px] text-slate-400">No enrolled students yet</p>
                ) : (
                  (data?.charts?.courseDistribution || []).map((c: any) => {
                    const maxCount = Math.max(1, ...(data?.charts?.courseDistribution || []).map((x: any) => x.count));
                    const width = Math.round((c.count / maxCount) * 100);
                    return (
                      <div key={c._id}>
                        <div className="flex justify-between text-[14px] font-medium text-slate-700">
                          <span className="truncate">{c.name}</span>
                          <span className="font-bold text-[#102f68]">{c.count}</span>
                        </div>
                        <div className="mt-1 h-2 w-full rounded-full bg-[#eef4ff]">
                          <div className="h-2 rounded-full bg-[#155eef]" style={{ width: `${width}%` }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Attendance Overview & Upcoming Batches */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card border-[#dce8ff] p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#102f68]">Attendance Overview</h3>
                <Link href="/admin/dashboard/attendance" className="text-[14px] font-semibold text-[#155eef] hover:underline">
                  Manage Attendance →
                </Link>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {['Present', 'Absent', 'Leave'].map((status) => {
                  const found = (data?.attendanceOverview || []).find((a: any) => a._id === status);
                  return (
                    <div key={status} className="rounded-lg bg-[#f5f8ff] p-3 text-center">
                      <div className="text-[20px] font-extrabold text-[#102f68]">{found?.count || 0}</div>
                      <div className="text-[12px] font-medium text-slate-500">{status}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card border-[#dce8ff] p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#102f68]">Upcoming & Ongoing Batches</h3>
                <Link href="/admin/dashboard/batches" className="text-[14px] font-semibold text-[#155eef] hover:underline">
                  All Batches →
                </Link>
              </div>
              <div className="mt-3 space-y-2.5">
                {(data?.upcomingBatches || []).map((b: any) => (
                  <div key={b._id} className="flex items-center justify-between rounded-lg border border-[#dce8ff] bg-[#f5f8ff] px-3 py-2 text-[14px]">
                    <div>
                      <div className="font-bold text-[#102f68]">{b.name} ({b.code})</div>
                      <div className="text-[12px] text-slate-500">{b.course?.name} • {b.classTiming}</div>
                    </div>
                    <span className="rounded-full bg-[#102f68] px-2.5 py-0.5 text-[12px] font-semibold text-white">
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Registrations & Audit Activity */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card border-[#dce8ff] p-5">
              <h3 className="text-[16px] font-bold text-[#102f68]">Recent Student Registrations</h3>
              <div className="mt-3 divide-y divide-slate-100">
                {(data?.recentRegistrations || []).map((s: any) => (
                  <div key={s._id} className="flex items-center justify-between py-2.5 text-[14px]">
                    <div>
                      <div className="font-bold text-[#102f68]">{s.fullName}</div>
                      <div className="text-[12px] text-slate-500">{s.enrollmentId} • {s.course?.name || 'Unassigned'}</div>
                    </div>
                    <span className="rounded bg-emerald-50 px-2.5 py-0.5 text-[12px] font-semibold text-emerald-700">{s.status}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card border-[#dce8ff] p-5">
              <h3 className="text-[16px] font-bold text-[#102f68]">Recent Admin Activities</h3>
              <div className="mt-3 divide-y divide-slate-100">
                {(data?.recentActivities || []).map((log: any) => (
                  <div key={log._id} className="flex items-center justify-between py-2 text-[14px]">
                    <div>
                      <span className="font-bold text-[#102f68]">{log.actorName}</span>{' '}
                      <span className="text-slate-600">{log.details || `${log.action} ${log.module}`}</span>
                    </div>
                    <span className="text-[12px] text-slate-400">
                      {new Date(log.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
