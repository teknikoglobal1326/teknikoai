'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, Users, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest } from '@/services/api';

const EMPTY_BATCH = {
  name: '',
  code: '',
  course: '',
  trainer: '',
  startDate: '',
  endDate: '',
  classTiming: '10:00 AM - 12:00 PM',
  weekdaysText: 'Mon, Wed, Fri',
  maxStudents: 30,
  room: 'Lab 01',
  mode: 'Hybrid',
  status: 'Upcoming',
};

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [trainers, setTrainers] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<any>(EMPTY_BATCH);
  const [roster, setRoster] = useState<any | null>(null);

  const loadData = useCallback(async () => {
    const [bRes, cRes, tRes] = await Promise.all([
      apiRequest<any[]>('/batches?limit=50'),
      apiRequest<any[]>('/courses?limit=50'),
      apiRequest<any[]>('/trainers?limit=50'),
    ]);
    setBatches(bRes.data || []);
    setCourses(cRes.data || []);
    setTrainers(tRes.data || []);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      maxStudents: Number(form.maxStudents || 30),
      weekdays: String(form.weekdaysText || '').split(',').map((s) => s.trim()).filter(Boolean),
    };
    delete payload.weekdaysText;

    if (editingId) {
      await apiRequest(`/batches/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await apiRequest('/batches', { method: 'POST', body: JSON.stringify(payload) });
    }
    setModalOpen(false);
    await loadData();
  };

  return (
    <AdminShell
      title="Batch Management"
      subtitle="Manage schedules, classroom labs, trainers, and enrolled student rosters"
      actions={
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm({ ...EMPTY_BATCH, course: courses[0]?._id || '', trainer: trainers[0]?._id || '' });
            setModalOpen(true);
          }}
          className="btn-primary py-2"
        >
          <Plus className="h-4 w-4" /> Create Batch
        </button>
      }
    >
      <div className="card overflow-x-auto border-[#dce8ff] p-4">
        <table className="w-full text-left text-[14px]">
          <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
            <tr>
              <th className="px-4 py-3">Batch</th>
              <th className="px-4 py-3">Course & Trainer</th>
              <th className="px-4 py-3">Schedule</th>
              <th className="px-4 py-3">Capacity</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {batches.map((b) => (
              <tr key={b._id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-semibold text-[#102f68]">{b.name}</div>
                  <div className="text-[12px] font-bold text-[#155eef]">{b.code}</div>
                </td>
                <td className="px-4 py-3 text-[14px]">
                  <div className="font-medium">{b.course?.name}</div>
                  <div className="text-[12px] text-slate-500">Trainer: {b.trainer?.name}</div>
                </td>
                <td className="px-4 py-3 text-[14px]">
                  <div>{b.classTiming}</div>
                  <div className="text-[12px] text-slate-500">{(b.weekdays || []).join(', ')} • {b.room}</div>
                </td>
                <td className="px-4 py-3 text-[14px] font-semibold">
                  {b.enrolledCount ?? 0} / {b.maxStudents}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-[#eef4ff] px-2.5 py-0.5 text-[12px] font-semibold text-[#102f68]">{b.status}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await apiRequest(`/batches/${b._id}`);
                        setRoster(res.data);
                      }}
                      className="rounded p-1.5 text-[#155eef] hover:bg-[#eef4ff]"
                      title="Enrolled Students"
                    >
                      <Users className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(b._id);
                        setForm({
                          ...b,
                          course: b.course?._id || '',
                          trainer: b.trainer?._id || '',
                          startDate: b.startDate ? new Date(b.startDate).toISOString().split('T')[0] : '',
                          endDate: b.endDate ? new Date(b.endDate).toISOString().split('T')[0] : '',
                          weekdaysText: (b.weekdays || []).join(', '),
                        });
                        setModalOpen(true);
                      }}
                      className="rounded p-1.5 text-[#102f68] hover:bg-[#eef4ff]"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm('Delete batch?')) return;
                        await apiRequest(`/batches/${b._id}`, { method: 'DELETE' });
                        await loadData();
                      }}
                      className="rounded p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">{editingId ? 'Edit Batch' : 'Create Batch'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required placeholder="Batch Name" className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <input type="text" required placeholder="Batch Code (e.g. PY-2026-M1)" className="input-field" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select required className="input-field" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>
                  <option value="">Select Course</option>
                  {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
                <select required className="input-field" value={form.trainer} onChange={(e) => setForm({ ...form, trainer: e.target.value })}>
                  <option value="">Select Trainer</option>
                  {trainers.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="date" required className="input-field" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                <input type="date" required className="input-field" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required placeholder="Timing" className="input-field" value={form.classTiming} onChange={(e) => setForm({ ...form, classTiming: e.target.value })} />
                <input type="text" placeholder="Weekdays (Mon, Wed, Fri)" className="input-field" value={form.weekdaysText} onChange={(e) => setForm({ ...form, weekdaysText: e.target.value })} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input type="number" placeholder="Max Students" className="input-field" value={form.maxStudents} onChange={(e) => setForm({ ...form, maxStudents: e.target.value })} />
                <input type="text" placeholder="Room / Lab" className="input-field" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
                <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
                <button type="submit" className="btn-primary">Save Batch</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {roster && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">Enrolled Students: {roster.batch.name}</h2>
              <button type="button" onClick={() => setRoster(null)}><X className="h-5 w-5" /></button>
            </div>
            {(roster.students || []).length === 0 ? (
              <p className="py-6 text-center text-[14px] text-slate-500">No students enrolled in this batch yet.</p>
            ) : (
              <div className="divide-y text-[14px]">
                {roster.students.map((s: any) => (
                  <div key={s._id} className="flex justify-between py-2.5">
                    <div>
                      <div className="font-bold text-[#102f68]">{s.fullName}</div>
                      <div className="text-[12px] text-slate-500">{s.email} • {s.phone}</div>
                    </div>
                    <span className="font-semibold text-[#155eef]">{s.enrollmentId}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
