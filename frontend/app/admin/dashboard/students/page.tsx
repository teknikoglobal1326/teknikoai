'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Download, Edit2, Eye, Plus, Search, Trash2, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest, downloadAuthorizedFile } from '@/services/api';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [batchFilter, setBatchFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<any | null>(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    qualification: '',
    course: '',
    batch: '',
    status: 'Active',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (search) params.set('search', search);
      if (courseFilter !== 'all') params.set('course', courseFilter);
      if (batchFilter !== 'all') params.set('batch', batchFilter);
      const [sRes, cRes, bRes] = await Promise.all([
        apiRequest<any[]>(`/students?${params.toString()}`),
        apiRequest<any[]>('/courses?limit=50'),
        apiRequest<any[]>('/batches?limit=50'),
      ]);
      setStudents(sRes.data || []);
      setCourses(cRes.data || []);
      setBatches(bRes.data || []);
    } finally {
      setLoading(false);
    }
  }, [search, courseFilter, batchFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openProfile = async (id: string) => {
    const res = await apiRequest(`/students/${id}`);
    setProfileData(res.data);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      course: form.course || undefined,
      batch: form.batch || undefined,
    };
    if (editingId) {
      await apiRequest(`/students/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await apiRequest('/students', { method: 'POST', body: JSON.stringify(payload) });
    }
    setModalOpen(false);
    await loadData();
  };

  return (
    <AdminShell
      title="Student Management"
      subtitle="Search, filter, export CSV, and inspect student academic & payment profiles"
      actions={
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => downloadAuthorizedFile('/students/export/csv', 'students-export.csv')}
            className="btn-outline py-2"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm({ fullName: '', email: '', phone: '', address: '', qualification: '', course: '', batch: '', status: 'Active' });
              setModalOpen(true);
            }}
            className="btn-primary py-2"
          >
            <Plus className="h-4 w-4" /> Add Student
          </button>
        </div>
      }
    >
      <div className="card p-4">
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#155eef]" />
            <input type="text" placeholder="Search name, email, ID..." className="input-field py-2 pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input-field max-w-xs py-2" value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
            <option value="all">All Courses</option>
            {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select className="input-field max-w-xs py-2" value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)}>
            <option value="all">All Batches</option>
            {batches.map((b) => <option key={b._id} value={b._id}>{b.name} ({b.code})</option>)}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
              <tr>
                <th className="px-4 py-3">Enrollment ID</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Course & Batch</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Loading...</td></tr>
              ) : students.map((s) => (
                <tr key={s._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-[12px] font-bold text-[#102f68]">{s.enrollmentId}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#102f68]">{s.fullName}</div>
                    <div className="text-[12px] text-slate-500">{s.email} • {s.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-[14px]">
                    <div className="font-medium text-slate-700">{s.course?.name || 'Unassigned'}</div>
                    <div className="text-[12px] text-slate-500">{s.batch ? `${s.batch.name} (${s.batch.code})` : 'No Batch'}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[12px] font-semibold text-emerald-700">{s.status}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button type="button" onClick={() => openProfile(s._id)} className="rounded p-1.5 text-[#155eef] hover:bg-[#eef4ff]" title="View Profile"><Eye className="h-4 w-4" /></button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(s._id);
                          setForm({
                            fullName: s.fullName,
                            email: s.email,
                            phone: s.phone,
                            address: s.address || '',
                            qualification: s.qualification || '',
                            course: s.course?._id || '',
                            batch: s.batch?._id || '',
                            status: s.status,
                          });
                          setModalOpen(true);
                        }}
                        className="rounded p-1.5 text-navy-700 hover:bg-navy-50"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm('Archive this student?')) return;
                          await apiRequest(`/students/${s._id}`, { method: 'DELETE' });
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
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">{editingId ? 'Edit Student' : 'Add Student'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <input type="text" required placeholder="Full Name" className="input-field" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <input type="email" required placeholder="Email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <input type="tel" required placeholder="Phone" className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select className="input-field" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>
                  <option value="">Select Course</option>
                  {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
                <select className="input-field" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })}>
                  <option value="">Select Batch</option>
                  {batches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Qualification" className="input-field" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
                <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
              <input type="text" placeholder="Address" className="input-field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
                <button type="submit" className="btn-primary">Save Student</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Profile Drawer */}
      {profileData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-[22px] font-bold text-[#102f68]">{profileData.student.fullName}</h2>
                <p className="text-[12px] font-semibold text-[#155eef]">{profileData.student.enrollmentId}</p>
              </div>
              <button type="button" onClick={() => setProfileData(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4 text-[14px]">
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#f5f8ff] p-3">
                <div><strong>Email:</strong> {profileData.student.email}</div>
                <div><strong>Phone:</strong> {profileData.student.phone}</div>
                <div><strong>Course:</strong> {profileData.student.course?.name || 'N/A'}</div>
                <div><strong>Batch:</strong> {profileData.student.batch?.name || 'N/A'}</div>
              </div>
              <div>
                <h3 className="mb-2 text-[16px] font-bold text-[#102f68]">Fee Summary</h3>
                {(profileData.fees || []).map((f: any) => (
                  <div key={f._id} className="flex justify-between rounded border p-2.5">
                    <span>{f.course?.name}</span>
                    <span>Payable: ₹{f.totalPayable} | Paid: ₹{f.paidAmount} | Balance: <strong className="text-red-600">₹{f.remainingBalance}</strong></span>
                  </div>
                ))}
              </div>
              <div>
                <h3 className="mb-2 font-bold text-navy-900">Payment History ({profileData.payments?.length || 0})</h3>
                {(profileData.payments || []).map((p: any) => (
                  <div key={p._id} className="flex justify-between border-b py-1.5">
                    <span>{p.receiptNumber} ({p.paymentMode})</span>
                    <span>₹{p.amount} • {new Date(p.paymentDate).toLocaleDateString('en-IN')}</span>
                  </div>
                ))}
              </div>
              <div>
                <h3 className="mb-2 font-bold text-navy-900">Attendance Records ({profileData.attendance?.length || 0})</h3>
                <div className="flex flex-wrap gap-2">
                  {(profileData.attendance || []).map((a: any, i: number) => (
                    <span key={i} className="rounded bg-slate-100 px-2 py-1">
                      {new Date(a.date).toLocaleDateString('en-IN')}: <strong>{a.status}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
