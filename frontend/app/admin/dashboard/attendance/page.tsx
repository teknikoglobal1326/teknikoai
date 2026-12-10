'use client';

import React, { useEffect, useState } from 'react';
import { CheckSquare, Save } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest } from '@/services/api';

export default function AdminAttendancePage() {
  const [batches, setBatches] = useState<any[]>([]);
  const [batchId, setBatchId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [rows, setRows] = useState<any[]>([]);
  const [report, setReport] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    apiRequest<any[]>('/batches?limit=50').then((res) => {
      const list = res.data || [];
      setBatches(list);
      if (list[0]) setBatchId(list[0]._id);
    });
    apiRequest<any>('/attendance/report').then((res) => setReport(res.data?.studentReport || []));
  }, []);

  const loadSheet = async () => {
    if (!batchId || !date) return;
    setMsg('');
    const res = await apiRequest<any>(`/attendance/sheet?batchId=${batchId}&date=${date}`);
    setRows(res.data?.rows || []);
  };

  useEffect(() => {
    loadSheet();
  }, [batchId, date]);

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      await apiRequest('/attendance/mark', {
        method: 'POST',
        body: JSON.stringify({
          batchId,
          date,
          records: rows.map((r) => ({
            student: r.student._id,
            status: r.status,
            remarks: r.remarks || '',
          })),
        }),
      });
      setMsg('Attendance saved successfully!');
      const rep = await apiRequest<any>(`/attendance/report?batchId=${batchId}`);
      setReport(rep.data?.studentReport || []);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell title="Attendance Management" subtitle="Mark daily batch attendance and generate student attendance percentage reports">
      {msg && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{msg}</div>}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Select Batch</label>
                <select className="input-field py-2" value={batchId} onChange={(e) => setBatchId(e.target.value)}>
                  {batches.map((b) => <option key={b._id} value={b._id}>{b.name} ({b.code})</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Date</label>
                <input type="date" className="input-field py-2" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
            </div>
            <button type="button" onClick={handleSave} disabled={saving || rows.length === 0} className="btn-primary py-2">
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>

          {rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">No students enrolled in this batch.</p>
          ) : (
            <div className="divide-y">
              {rows.map((r, idx) => (
                <div key={r.student._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="text-[14px] font-semibold text-[#102f68]">{r.student.fullName}</div>
                    <div className="text-[12px] text-slate-500">{r.student.enrollmentId}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {(['Present', 'Absent', 'Leave'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          const next = [...rows];
                          next[idx].status = st;
                          setRows(next);
                        }}
                        className={`rounded-lg px-3 py-1.5 text-[14px] font-semibold transition ${
                          r.status === st
                            ? st === 'Present'
                              ? 'bg-emerald-600 text-white'
                              : st === 'Absent'
                              ? 'bg-red-600 text-white'
                              : 'bg-amber-500 text-white'
                            : 'border border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5 lg:col-span-5">
          <h3 className="flex items-center gap-2 text-[16px] font-bold text-[#102f68]">
            <CheckSquare className="h-4 w-4 text-[#155eef]" /> Attendance Percentage Report
          </h3>
          <div className="mt-4 divide-y text-[14px]">
            {report.length === 0 ? (
              <p className="py-8 text-center text-slate-400">No attendance history yet.</p>
            ) : (
              report.map((s) => (
                <div key={s.studentId} className="flex items-center justify-between py-2.5">
                  <div>
                    <div className="font-bold text-[#102f68]">{s.fullName}</div>
                    <div className="text-[12px] text-slate-500">{s.enrollmentId} • {s.present}/{s.total} Present</div>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${s.percentage >= 75 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                    {s.percentage}%
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
