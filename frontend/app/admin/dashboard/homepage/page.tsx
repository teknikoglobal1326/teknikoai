'use client';

import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Edit2, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest, resolveMediaUrl, uploadSingleFile } from '@/services/api';
import { useSettings } from '@/context/SettingsContext';
import { HomepageSection } from '@/types';

export default function AdminHomepagePage() {
  const { settings, refreshSettings } = useSettings();
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [editingSectionIdx, setEditingSectionIdx] = useState<number | null>(null);
  const [sectionForm, setSectionForm] = useState<HomepageSection | null>(null);
  const [bannerModal, setBannerModal] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerForm, setBannerForm] = useState({
    title: '',
    badgeText: '',
    heading: '',
    description: '',
    desktopImage: '',
    mobileImage: '',
    ctaText: 'Explore Courses',
    ctaUrl: '/courses',
    secondaryCtaText: 'Apply Online',
    secondaryCtaUrl: '/admission',
    order: 1,
    isActive: true,
  });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setSections([...(settings.homepageSections || [])].sort((a, b) => a.order - b.order));
  }, [settings]);

  const loadBanners = async () => {
    const res = await apiRequest<any[]>('/banners?includeInactive=true&limit=20');
    setBanners(res.data || []);
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const persistSections = async (next: HomepageSection[]) => {
    const ordered = next.map((s, idx) => ({ ...s, order: idx + 1 }));
    setSections(ordered);
    await apiRequest('/settings/homepage-sections', {
      method: 'PUT',
      body: JSON.stringify({ homepageSections: ordered }),
    });
    await refreshSettings();
    setMsg('Homepage sections updated live!');
  };

  const moveSection = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    await persistSections(copy);
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBannerId) {
      await apiRequest(`/banners/${editingBannerId}`, { method: 'PUT', body: JSON.stringify(bannerForm) });
    } else {
      await apiRequest('/banners', { method: 'POST', body: JSON.stringify(bannerForm) });
    }
    setBannerModal(false);
    setMsg('Banner saved!');
    await loadBanners();
  };

  return (
    <AdminShell title="Homepage & Banner Management" subtitle="Enable, disable, reorder, add, or edit homepage sections and hero banners">
      {msg && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{msg}</div>}
      <div className="space-y-6">
        {/* Hero Banners */}
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[22px] font-bold text-[#102f68]">Hero Banners</h2>
            <button
              type="button"
              onClick={() => {
                setEditingBannerId(null);
                setBannerForm({
                  title: '',
                  badgeText: 'Admissions Open 2026',
                  heading: '',
                  description: '',
                  desktopImage: '',
                  mobileImage: '',
                  ctaText: 'Explore Courses',
                  ctaUrl: '/courses',
                  secondaryCtaText: 'Apply Online',
                  secondaryCtaUrl: '/admission',
                  order: banners.length + 1,
                  isActive: true,
                });
                setBannerModal(true);
              }}
              className="btn-primary py-1.5"
            >
              <Plus className="h-4 w-4" /> Add Banner
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {banners.map((b) => (
              <div key={b._id} className="flex items-center justify-between gap-4 rounded-xl border p-4">
                <div className="flex items-center gap-3">
                  {b.desktopImage && <img src={resolveMediaUrl(b.desktopImage)} alt="" className="h-14 w-20 rounded object-cover" />}
                  <div>
                    <div className="text-[16px] font-bold text-[#102f68]">{b.heading}</div>
                    <div className="text-[12px] text-slate-500">Order: {b.order} • {b.isActive ? 'Active' : 'Inactive'}</div>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBannerId(b._id);
                      setBannerForm(b);
                      setBannerModal(true);
                    }}
                    className="rounded p-1.5 text-[#155eef] hover:bg-[#eef4ff]"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm('Delete banner?')) return;
                      await apiRequest(`/banners/${b._id}`, { method: 'DELETE' });
                      await loadBanners();
                    }}
                    className="rounded p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Homepage Sections */}
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[22px] font-bold text-[#102f68]">Homepage Sections (Live Ordering & Visibility)</h2>
            <button
              type="button"
              onClick={() => {
                setEditingSectionIdx(-1);
                setSectionForm({
                  key: `custom_${Date.now()}`,
                  type: 'custom',
                  title: 'New Custom Section',
                  subtitle: 'Announcement',
                  description: '',
                  ctaText: 'Learn More',
                  ctaUrl: '/courses',
                  enabled: true,
                  order: sections.length + 1,
                });
              }}
              className="btn-outline py-1.5"
            >
              <Plus className="h-4 w-4" /> Add Custom Section
            </button>
          </div>
          <div className="divide-y">
            {sections.map((sec, idx) => (
              <div key={sec.key} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#eef4ff] px-2 py-0.5 text-[12px] font-bold uppercase text-[#102f68]">{sec.type}</span>
                    <span className="text-[16px] font-bold text-[#102f68]">{sec.title}</span>
                  </div>
                  <div className="text-[12px] text-slate-500">{sec.subtitle}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const next = [...sections];
                      next[idx] = { ...next[idx], enabled: !next[idx].enabled };
                      await persistSections(next);
                    }}
                    className={`rounded-full px-3 py-1 text-[12px] font-semibold ${sec.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}
                  >
                    {sec.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                  <button type="button" onClick={() => moveSection(idx, -1)} className="rounded border p-1.5 hover:bg-slate-50"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => moveSection(idx, 1)} className="rounded border p-1.5 hover:bg-slate-50"><ArrowDown className="h-3.5 w-3.5" /></button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSectionIdx(idx);
                      setSectionForm({ ...sec });
                    }}
                    className="rounded p-1.5 text-[#155eef] hover:bg-[#eef4ff]"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  {sec.type === 'custom' && (
                    <button
                      type="button"
                      onClick={() => persistSections(sections.filter((_, i) => i !== idx))}
                      className="rounded p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Section Modal */}
      {sectionForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">Edit Homepage Section</h2>
              <button type="button" onClick={() => setSectionForm(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Title" className="input-field" value={sectionForm.title} onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })} />
              <input type="text" placeholder="Subtitle" className="input-field" value={sectionForm.subtitle} onChange={(e) => setSectionForm({ ...sectionForm, subtitle: e.target.value })} />
              <textarea rows={3} placeholder="Description" className="input-field" value={sectionForm.description || ''} onChange={(e) => setSectionForm({ ...sectionForm, description: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="CTA Text" className="input-field" value={sectionForm.ctaText || ''} onChange={(e) => setSectionForm({ ...sectionForm, ctaText: e.target.value })} />
                <input type="text" placeholder="CTA URL" className="input-field" value={sectionForm.ctaUrl || ''} onChange={(e) => setSectionForm({ ...sectionForm, ctaUrl: e.target.value })} />
              </div>
              <button
                type="button"
                onClick={async () => {
                  const next = [...sections];
                  if (editingSectionIdx === -1) next.push(sectionForm);
                  else if (editingSectionIdx !== null) next[editingSectionIdx] = sectionForm;
                  await persistSections(next);
                  setSectionForm(null);
                }}
                className="btn-primary w-full"
              >
                <Save className="h-4 w-4" /> Save Section
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Banner Modal */}
      {bannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">{editingBannerId ? 'Edit Banner' : 'Add Banner'}</h2>
              <button type="button" onClick={() => setBannerModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSaveBanner} className="space-y-3">
              <input type="text" required placeholder="Banner Internal Title" className="input-field" value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} />
              <input type="text" placeholder="Badge Text" className="input-field" value={bannerForm.badgeText} onChange={(e) => setBannerForm({ ...bannerForm, badgeText: e.target.value })} />
              <input type="text" required placeholder="Main Heading" className="input-field" value={bannerForm.heading} onChange={(e) => setBannerForm({ ...bannerForm, heading: e.target.value })} />
              <textarea rows={3} placeholder="Description" className="input-field" value={bannerForm.description} onChange={(e) => setBannerForm({ ...bannerForm, description: e.target.value })} />
              <div className="flex gap-2">
                <input type="text" placeholder="Desktop Image URL" className="input-field" value={bannerForm.desktopImage} onChange={(e) => setBannerForm({ ...bannerForm, desktopImage: e.target.value })} />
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
                      setBannerForm((p) => ({ ...p, desktopImage: url, mobileImage: url }));
                    }}
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Primary CTA Text" className="input-field" value={bannerForm.ctaText} onChange={(e) => setBannerForm({ ...bannerForm, ctaText: e.target.value })} />
                <input type="text" placeholder="Primary CTA URL" className="input-field" value={bannerForm.ctaUrl} onChange={(e) => setBannerForm({ ...bannerForm, ctaUrl: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Order" className="input-field" value={bannerForm.order} onChange={(e) => setBannerForm({ ...bannerForm, order: Number(e.target.value) })} />
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input type="checkbox" checked={bannerForm.isActive} onChange={(e) => setBannerForm({ ...bannerForm, isActive: e.target.checked })} /> Active
                </label>
              </div>
              <button type="submit" className="btn-primary w-full">Save Banner</button>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
