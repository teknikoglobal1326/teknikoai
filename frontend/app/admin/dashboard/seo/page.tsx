'use client';

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest } from '@/services/api';
import { useSettings } from '@/context/SettingsContext';

export default function AdminSeoPage() {
  const { settings, refreshSettings } = useSettings();
  const [seo, setSeo] = useState(settings.seoDefaults);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setSeo(settings.seoDefaults || { title: '', description: '', keywords: '', ogImage: '' });
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/settings', { method: 'PUT', body: JSON.stringify({ seoDefaults: seo }) });
    await refreshSettings();
    setMsg('Global SEO settings saved!');
  };

  return (
    <AdminShell title="SEO Settings" subtitle="Configure default meta titles, descriptions, keywords, and Open Graph image">
      {msg && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{msg}</div>}
      <form onSubmit={handleSave} className="card max-w-2xl space-y-4 border-[#dce8ff] p-6">
        <div>
          <label className="mb-1 block text-[12px] font-semibold">Default Meta Title</label>
          <input type="text" className="input-field" value={seo?.title || ''} onChange={(e) => setSeo({ ...seo, title: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-[12px] font-semibold">Default Meta Description</label>
          <textarea rows={3} className="input-field" value={seo?.description || ''} onChange={(e) => setSeo({ ...seo, description: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-[12px] font-semibold">Keywords (comma separated)</label>
          <input type="text" className="input-field" value={seo?.keywords || ''} onChange={(e) => setSeo({ ...seo, keywords: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-[12px] font-semibold">Open Graph Image URL</label>
          <input type="text" className="input-field" value={seo?.ogImage || ''} onChange={(e) => setSeo({ ...seo, ogImage: e.target.value })} />
        </div>
        <button type="submit" className="btn-primary"><Save className="h-4 w-4" /> Save SEO Settings</button>
      </form>
    </AdminShell>
  );
}
