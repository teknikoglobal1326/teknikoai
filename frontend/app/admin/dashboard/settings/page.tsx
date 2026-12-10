'use client';

import React, { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest, resolveMediaUrl, uploadSingleFile } from '@/services/api';
import { useSettings } from '@/context/SettingsContext';

export default function AdminGeneralSettingsPage() {
  const { settings, refreshSettings } = useSettings();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await apiRequest('/settings', { method: 'PUT', body: JSON.stringify(form) });
      await refreshSettings();
      setMsg('General settings and theme colors updated across the entire website!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell title="General Settings" subtitle="Configure institute branding, contact info, social links, and dynamic theme colors">
      {msg && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{msg}</div>}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="card grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
          <h2 className="md:col-span-2 text-[22px] font-bold text-[#102f68]">Institute Identity</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold">Website / Institute Name</label>
            <input type="text" className="input-field" value={form.siteName || ''} onChange={(e) => setForm({ ...form, siteName: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Tagline</label>
            <input type="text" className="input-field" value={form.tagline || ''} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Logo URL</label>
            <div className="flex gap-2">
              <input type="text" className="input-field" value={form.logo || ''} onChange={(e) => setForm({ ...form, logo: e.target.value })} />
              <label className="btn-outline shrink-0 cursor-pointer">
                <Upload className="h-4 w-4" /> Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const url = await uploadSingleFile(f);
                    setForm((p) => ({ ...p, logo: url }));
                  }}
                />
              </label>
            </div>
            {form.logo && <img src={resolveMediaUrl(form.logo)} alt="Logo" className="mt-2 h-10 object-contain" />}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Opening Hours</label>
            <input type="text" className="input-field" value={form.openingHours || ''} onChange={(e) => setForm({ ...form, openingHours: e.target.value })} />
          </div>
        </div>

        <div className="card grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
          <h2 className="md:col-span-2 text-[22px] font-bold text-[#102f68]">Contact & Location (Updates Header & Footer)</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold">Email</label>
            <input type="email" className="input-field" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Phone</label>
            <input type="text" className="input-field" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">WhatsApp</label>
            <input type="text" className="input-field" value={form.whatsapp || ''} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Google Maps Link</label>
            <input type="text" className="input-field" value={form.mapUrl || ''} onChange={(e) => setForm({ ...form, mapUrl: e.target.value })} />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Institute Address</label>
            <input type="text" className="input-field" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
        </div>

        <div className="card grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
          <h2 className="md:col-span-2 text-[22px] font-bold text-[#102f68]">Social Media Links (Updates Footer)</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold">Facebook URL</label>
            <input type="url" className="input-field" placeholder="https://facebook.com/your-page" value={form.socialLinks?.facebook || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, facebook: e.target.value } })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Instagram URL</label>
            <input type="url" className="input-field" placeholder="https://instagram.com/your-profile" value={form.socialLinks?.instagram || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, instagram: e.target.value } })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">LinkedIn URL</label>
            <input type="url" className="input-field" placeholder="https://linkedin.com/company/your-page" value={form.socialLinks?.linkedin || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">YouTube URL</label>
            <input type="url" className="input-field" placeholder="https://youtube.com/@your-channel" value={form.socialLinks?.youtube || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, youtube: e.target.value } })} />
          </div>
        </div>

        <div className="card grid grid-cols-2 gap-4 border-[#dce8ff] p-6 sm:grid-cols-4">
          <h2 className="col-span-2 sm:col-span-4 text-[22px] font-bold text-[#102f68]">Website Theme Colors</h2>
          <div>
            <label className="mb-1 block text-[12px] font-semibold">Primary Navy</label>
            <input type="color" className="h-10 w-full rounded border p-1" value={form.themeColors?.primary || '#102f68'} onChange={(e) => setForm({ ...form, themeColors: { ...form.themeColors, primary: e.target.value } })} />
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold">Secondary Blue</label>
            <input type="color" className="h-10 w-full rounded border p-1" value={form.themeColors?.secondary || '#155eef'} onChange={(e) => setForm({ ...form, themeColors: { ...form.themeColors, secondary: e.target.value } })} />
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold">Accent Light Blue</label>
            <input type="color" className="h-10 w-full rounded border p-1" value={form.themeColors?.accent || '#155eef'} onChange={(e) => setForm({ ...form, themeColors: { ...form.themeColors, accent: e.target.value } })} />
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold">Accent Hover</label>
            <input type="color" className="h-10 w-full rounded border p-1" value={form.themeColors?.accentHover || '#114ec9'} onChange={(e) => setForm({ ...form, themeColors: { ...form.themeColors, accentHover: e.target.value } })} />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save General Settings'}
        </button>
      </form>
    </AdminShell>
  );
}
