'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { PhoneCall, Search, Trash2, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest } from '@/services/api';

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any | null>(null);
  const [form, setForm] = useState({ status: 'New', assignedStaff: '', followUpDate: '', notes: '' });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search) params.set('search', search);
      const [eRes, uRes] = await Promise.all([
        apiRequest<any[]>(`/enquiries?${params.toString()}`),
        apiRequest<any[]>('/users?limit=50'),
      ]);
      setEnquiries(eRes.data || []);
      setStaff((uRes.data || []).filter((u: any) => u.role !== 'Student'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    await apiRequest(`/enquiries/${selected._id}`, {
      method: 'PUT',
      body: JSON.stringify(form),
    });
    setSelected(null);
    await loadData();
  };

  return (
    <AdminShell title="Enquiry Management" subtitle="Track leads, follow-ups, staff assignments, and conversions">
      <div className="card p-4">
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#155eef]" />
            <input type="text" placeholder="Search leads..." className="input-field py-2 pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input-field max-w-xs py-2" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Follow-up">Follow-up</option>
            <option value="Converted">Converted</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
              <tr>
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Course / Source</th>
                <th className="px-4 py-3">Follow-Up</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Loading...</td></tr>
              ) : enquiries.map((enq) => (
                <tr key={enq._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#102f68]">{enq.name}</div>
                    <div className="text-[12px] text-slate-500">{enq.phone} • {enq.email}</div>
                  </td>
                  <td className="px-4 py-3 text-[14px]">
                    <div className="font-medium">{enq.interestedCourse?.name || enq.courseNameFallback || 'General'}</div>
                    <div className="text-[12px] text-slate-500">{enq.source}</div>
                  </td>
                  <td className="px-4 py-3 text-[14px]">
                    {enq.followUpDate ? new Date(enq.followUpDate).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[#eef4ff] px-2.5 py-0.5 text-[12px] font-semibold text-[#155eef]">{enq.status}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(enq);
                          setForm({
                            status: enq.status,
                            assignedStaff: enq.assignedStaff?._id || '',
                            followUpDate: enq.followUpDate ? new Date(enq.followUpDate).toISOString().split('T')[0] : '',
                            notes: enq.notes || '',
                          });
                        }}
                        className="btn-navy py-1.5"
                      >
                        <PhoneCall className="h-4 w-4" /> Follow Up
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm('Delete enquiry?')) return;
                          await apiRequest(`/enquiries/${enq._id}`, { method: 'DELETE' });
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

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">Enquiry Follow-up: {selected.name}</h2>
              <button type="button" onClick={() => setSelected(null)}><X className="h-5 w-5" /></button>
            </div>
            <p className="mb-3 rounded bg-slate-50 p-3 text-xs text-slate-600">{selected.message || 'No initial message'}</p>
            <form onSubmit={handleUpdate} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Status</label>
                  <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Converted">Converted</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Assign Staff</label>
                  <select className="input-field" value={form.assignedStaff} onChange={(e) => setForm({ ...form, assignedStaff: e.target.value })}>
                    <option value="">Unassigned</option>
                    {staff.map((u) => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Next Follow-Up Date</label>
                <input type="date" className="input-field" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Counselor Notes</label>
                <textarea rows={3} className="input-field" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelected(null)} className="btn-outline">Cancel</button>
                <button type="submit" className="btn-primary">Save Update</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
