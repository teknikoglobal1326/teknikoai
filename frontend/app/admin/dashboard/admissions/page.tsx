'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Search, UserCheck, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest } from '@/services/api';

export default function AdminAdmissionsPage() {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any | null>(null);
  const [convertBatch, setConvertBatch] = useState('');
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search) params.set('search', search);
      const [aRes, bRes] = await Promise.all([
        apiRequest<any[]>(`/admissions?${params.toString()}`),
        apiRequest<any[]>('/batches?limit=50'),
      ]);
      setAdmissions(aRes.data || []);
      setBatches(bRes.data || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusUpdate = async (id: string, status: string) => {
    await apiRequest(`/admissions/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status, internalNotes: notes }),
    });
    setMsg(`Application marked as ${status}`);
    await loadData();
  };

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const res = await apiRequest<any>(`/admissions/${selected._id}/convert`, {
      method: 'POST',
      body: JSON.stringify({ assignedBatch: convertBatch || undefined, discount, internalNotes: notes }),
    });
    setMsg(`Enrolled! Generated Enrollment ID: ${res.data.student.enrollmentId}`);
    setSelected(null);
    await loadData();
  };

  return (
    <AdminShell title="Admission Management" subtitle="Review online applications, assign batches, and convert to enrolled student records">
      {msg && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{msg}</div>}
      <div className="card p-4">
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#155eef]" />
            <input type="text" placeholder="Search applicant..." className="input-field py-2 pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input-field max-w-xs py-2" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
            <option value="Approved">Approved</option>
            <option value="Enrolled">Enrolled</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
              <tr>
                <th className="px-4 py-3">App No</th>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Course & Mode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Loading...</td></tr>
              ) : admissions.map((a) => (
                <tr key={a._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-[12px] font-bold text-[#102f68]">
                    <div>{a.applicationNumber}</div>
                    {a.enrollmentId && <div className="text-emerald-700">{a.enrollmentId}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#102f68]">{a.studentName}</div>
                    <div className="text-[12px] text-slate-500">{a.email} • {a.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-[14px]">
                    <div className="font-medium text-slate-700">{a.course?.name}</div>
                    <div className="text-[12px] text-slate-500">{a.courseMode} • {a.qualification}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      a.status === 'Enrolled' || a.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                      a.status === 'Rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(a);
                        setConvertBatch(a.assignedBatch?._id || a.preferredBatch?._id || '');
                        setNotes(a.internalNotes || '');
                        setDiscount(0);
                      }}
                      className="btn-navy py-1.5"
                    >
                      <UserCheck className="h-4 w-4" /> Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">Review Application: {selected.applicationNumber}</h2>
              <button type="button" onClick={() => setSelected(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3 text-[14px]">
              <div className="space-y-1 rounded-lg bg-[#f5f8ff] p-3">
                <div><strong>Name:</strong> {selected.studentName}</div>
                <div><strong>Course:</strong> {selected.course?.name}</div>
                <div><strong>Address:</strong> {selected.address}</div>
                <div><strong>Message:</strong> {selected.message || '—'}</div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold">Internal Notes</label>
                <textarea rows={2} className="input-field" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => handleStatusUpdate(selected._id, 'Under Review')} className="btn-outline py-1.5">Mark Under Review</button>
                <button type="button" onClick={() => handleStatusUpdate(selected._id, 'Rejected')} className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-[14px] font-semibold text-red-700">Reject</button>
              </div>
              {!selected.convertedStudentId && (
                <form onSubmit={handleConvert} className="mt-4 space-y-3 border-t pt-4">
                  <h3 className="text-[16px] font-bold text-[#102f68]">Approve & Convert to Student Record</h3>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">Assign Batch</label>
                    <select className="input-field" value={convertBatch} onChange={(e) => setConvertBatch(e.target.value)}>
                      <option value="">Assign Later</option>
                      {batches.map((b) => <option key={b._id} value={b._id}>{b.name} ({b.code})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Scholarship / Fee Discount (INR)</label>
                    <input type="number" min={0} className="input-field" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
                  </div>
                  <button type="submit" className="btn-primary w-full">
                    <CheckCircle2 className="h-4 w-4" /> Approve, Enroll & Generate Student ID
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
