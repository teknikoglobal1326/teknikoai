'use client';

import React, { useEffect, useState } from 'react';
import { Briefcase, Plus, Trash2, Users, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest } from '@/services/api';

export default function AdminPlacementsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [placedModal, setPlacedModal] = useState<any | null>(null);
  const [form, setForm] = useState({
    companyName: '',
    jobTitle: '',
    jobDescription: '',
    eligibility: '',
    salaryDetails: '',
    location: '',
    deadline: '',
    status: 'Open',
  });
  const [placedForm, setPlacedForm] = useState({ studentName: '', role: '', package: '', testimonial: '' });

  const loadData = async () => {
    const res = await apiRequest<any[]>('/placements');
    setItems(res.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/placements', {
      method: 'POST',
      body: JSON.stringify({ ...form, deadline: form.deadline || undefined }),
    });
    setModalOpen(false);
    await loadData();
  };

  const handleAddPlaced = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placedModal) return;
    await apiRequest(`/placements/${placedModal._id}/placed`, {
      method: 'POST',
      body: JSON.stringify(placedForm),
    });
    setPlacedModal(null);
    setPlacedForm({ studentName: '', role: '', package: '', testimonial: '' });
    await loadData();
  };

  return (
    <AdminShell
      title="Placement Management"
      subtitle="Post company job openings, review student applications, and track placed alumni"
      actions={
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary py-2">
          <Plus className="h-4 w-4" /> Add Job Opening
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {items.map((p) => (
          <div key={p._id} className="card space-y-3 border-[#dce8ff] p-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[12px] font-bold uppercase text-[#155eef]">
                <Briefcase className="h-4 w-4" /> {p.companyName}
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${p.status === 'Open' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                {p.status}
              </span>
            </div>
            <h3 className="text-[16px] font-bold text-[#102f68]">{p.jobTitle}</h3>
            <p className="text-[14px] text-slate-600">{p.jobDescription}</p>
            <div className="text-[12px] text-slate-500">
              <strong>Salary:</strong> {p.salaryDetails} • <strong>Location:</strong> {p.location}
            </div>
            <div className="flex items-center justify-between border-t pt-3 text-[12px]">
              <span className="font-semibold text-[#102f68]">
                Applications: {p.applications?.length || 0} | Placed: {p.placedStudents?.length || 0}
              </span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setPlacedModal(p)} className="btn-outline py-1.5">
                  <Users className="h-4 w-4" /> Add Placed Student
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!confirm('Delete placement?')) return;
                    await apiRequest(`/placements/${p._id}`, { method: 'DELETE' });
                    await loadData();
                  }}
                  className="rounded p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">Add Placement Opportunity</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <input type="text" required placeholder="Company Name" className="input-field" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
              <input type="text" required placeholder="Job Title" className="input-field" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
              <textarea rows={3} required placeholder="Job Description" className="input-field" value={form.jobDescription} onChange={(e) => setForm({ ...form, jobDescription: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Salary / Package" className="input-field" value={form.salaryDetails} onChange={(e) => setForm({ ...form, salaryDetails: e.target.value })} />
                <input type="text" placeholder="Location" className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Eligibility" className="input-field" value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} />
                <input type="date" className="input-field" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
              </div>
              <button type="submit" className="btn-primary w-full">Publish Opportunity</button>
            </form>
          </div>
        </div>
      )}

      {placedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">Record Placed Student ({placedModal.companyName})</h2>
              <button type="button" onClick={() => setPlacedModal(null)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleAddPlaced} className="space-y-3">
              <input type="text" required placeholder="Student Name" className="input-field" value={placedForm.studentName} onChange={(e) => setPlacedForm({ ...placedForm, studentName: e.target.value })} />
              <input type="text" required placeholder="Role Offered" className="input-field" value={placedForm.role} onChange={(e) => setPlacedForm({ ...placedForm, role: e.target.value })} />
              <input type="text" placeholder="Package (e.g. INR 6.5 LPA)" className="input-field" value={placedForm.package} onChange={(e) => setPlacedForm({ ...placedForm, package: e.target.value })} />
              <textarea rows={2} placeholder="Student Success Quote" className="input-field" value={placedForm.testimonial} onChange={(e) => setPlacedForm({ ...placedForm, testimonial: e.target.value })} />
              <button type="submit" className="btn-primary w-full">Save Placed Record</button>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
