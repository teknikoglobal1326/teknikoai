'use client';

import React, { useEffect, useState } from 'react';
import { Lock, Save } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/services/api';

export default function AdminSecurityPage() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState({ name: '', phone: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [logs, setLogs] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || '', phone: user.phone || '' });
    }
    apiRequest<any[]>('/users/audit-logs?limit=25')
      .then((res) => setLogs(res.data || []))
      .catch(() => {});
  }, [user]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    await apiRequest('/auth/profile', { method: 'PUT', body: JSON.stringify(profile) });
    await refreshUser();
    setMsg('Profile updated!');
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiRequest('/auth/change-password', { method: 'PUT', body: JSON.stringify(passwords) });
      setPasswords({ currentPassword: '', newPassword: '' });
      setMsg('Password updated successfully!');
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  return (
    <AdminShell title="Profile & Security" subtitle="Update your admin profile, password, and inspect security audit logs">
      {msg && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{msg}</div>}
      {err && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{err}</div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={handleProfileSave} className="card space-y-4 border-[#dce8ff] p-6">
          <h2 className="text-[22px] font-bold text-[#102f68]">Admin Profile</h2>
          <input type="text" required placeholder="Full Name" className="input-field" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          <input type="tel" placeholder="Phone" className="input-field" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
          <button type="submit" className="btn-primary"><Save className="h-4 w-4" /> Save Profile</button>
        </form>

        <form onSubmit={handlePasswordChange} className="card space-y-4 border-[#dce8ff] p-6">
          <h2 className="text-[22px] font-bold text-[#102f68]">Change Password</h2>
          <input type="password" required placeholder="Current Password" className="input-field" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
          <input type="password" required minLength={6} placeholder="New Password (min 6 chars)" className="input-field" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
          <button type="submit" className="btn-navy"><Lock className="h-4 w-4" /> Update Password</button>
        </form>
      </div>

      <div className="card mt-6 border-[#dce8ff] p-5">
        <h2 className="mb-3 text-[22px] font-bold text-[#102f68]">Security Audit Logs</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
              <tr>
                <th className="px-3 py-2">Actor</th>
                <th className="px-3 py-2">Action</th>
                <th className="px-3 py-2">Module</th>
                <th className="px-3 py-2">Details</th>
                <th className="px-3 py-2">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {logs.map((l) => (
                <tr key={l._id}>
                  <td className="px-3 py-2 font-semibold">{l.actorName} ({l.actorRole || 'Public'})</td>
                  <td className="px-3 py-2 font-bold text-[#155eef]">{l.action}</td>
                  <td className="px-3 py-2">{l.module}</td>
                  <td className="px-3 py-2">{l.details}</td>
                  <td className="px-3 py-2 text-slate-500">{new Date(l.createdAt).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
