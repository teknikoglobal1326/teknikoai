'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest } from '@/services/api';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'Admission Staff', isActive: true });

  const loadData = async () => {
    const [uRes, rRes] = await Promise.all([
      apiRequest<any[]>('/users?limit=50'),
      apiRequest<any>('/users/roles/all'),
    ]);
    setUsers(uRes.data || []);
    setRoles(rRes.data?.roles || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/users', { method: 'POST', body: JSON.stringify(form) });
    setModalOpen(false);
    setForm({ name: '', email: '', password: '', phone: '', role: 'Admission Staff', isActive: true });
    await loadData();
  };

  return (
    <AdminShell
      title="User & Role Management"
      subtitle="Manage staff accounts, trainers, students, and role-based access control"
      actions={
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary py-2">
          <Plus className="h-4 w-4" /> Add User
        </button>
      }
    >
      <div className="space-y-6">
        <div className="card overflow-x-auto border-[#dce8ff] p-4">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-[#102f68]">{u.name}</td>
                  <td className="px-4 py-3 text-[14px]">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded border border-slate-200 px-2 py-1 text-xs"
                      value={u.role}
                      onChange={async (e) => {
                        await apiRequest(`/users/${u._id}`, { method: 'PUT', body: JSON.stringify({ role: e.target.value }) });
                        await loadData();
                      }}
                    >
                      {['Super Admin', 'Admin', 'Manager', 'Admission Staff', 'Trainer', 'Student'].map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/users/${u._id}`, { method: 'PUT', body: JSON.stringify({ isActive: !u.isActive }) });
                        await loadData();
                      }}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}
                    >
                      {u.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm('Delete user?')) return;
                        await apiRequest(`/users/${u._id}`, { method: 'DELETE' });
                        await loadData();
                      }}
                      className="rounded p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card border-[#dce8ff] p-5">
          <h2 className="mb-3 text-[22px] font-bold text-[#102f68]">System Roles & Permissions</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {roles.map((r) => (
              <div key={r._id} className="rounded-xl border border-[#dce8ff] p-4">
                <div className="text-[16px] font-bold text-[#102f68]">{r.name}</div>
                <p className="mt-1 text-[14px] text-slate-500">{r.description}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {(r.permissions || []).map((p: string) => (
                    <span key={p} className="rounded bg-[#eef4ff] px-2 py-0.5 text-[12px] font-semibold text-[#102f68]">{p}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">Create Staff / User Account</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input type="text" required placeholder="Full Name" className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input type="email" required placeholder="Email Address" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input type="password" required minLength={6} placeholder="Password" className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <input type="tel" placeholder="Phone" className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <select className="input-field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {['Super Admin', 'Admin', 'Manager', 'Admission Staff', 'Trainer', 'Student'].map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <button type="submit" className="btn-primary w-full">Create User</button>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
