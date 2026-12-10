'use client';

import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Save, Trash2, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest } from '@/services/api';
import { useSettings } from '@/context/SettingsContext';

export default function AdminWebsiteManagementPage() {
  const { settings, refreshSettings } = useSettings();
  const [pages, setPages] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pageForm, setPageForm] = useState({
    title: '',
    slug: '',
    subtitle: '',
    heroImage: '',
    content: '',
    seoTitle: '',
    seoDescription: '',
    isPublished: true,
  });
  const [headerCfg, setHeaderCfg] = useState(settings.headerConfig);
  const [footerCfg, setFooterCfg] = useState(settings.footerConfig);
  const [msg, setMsg] = useState('');

  const loadPages = async () => {
    const res = await apiRequest<any[]>('/pages?includeInactive=true&limit=50');
    setPages(res.data || []);
  };

  useEffect(() => {
    loadPages();
  }, []);

  useEffect(() => {
    setHeaderCfg(settings.headerConfig);
    setFooterCfg(settings.footerConfig);
  }, [settings]);

  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await apiRequest(`/pages/${editingId}`, { method: 'PUT', body: JSON.stringify(pageForm) });
    } else {
      await apiRequest('/pages', { method: 'POST', body: JSON.stringify(pageForm) });
    }
    setModalOpen(false);
    setMsg('Page saved successfully');
    await loadPages();
  };

  const handleSaveHeaderFooter = async () => {
    await apiRequest('/settings', {
      method: 'PUT',
      body: JSON.stringify({ headerConfig: headerCfg, footerConfig: footerCfg }),
    });
    await refreshSettings();
    setMsg('Header & Footer navigation updated!');
  };

  return (
    <AdminShell
      title="Website Management"
      subtitle="Manage dynamic CMS pages, header navigation menu, and footer links"
      actions={
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setPageForm({ title: '', slug: '', subtitle: '', heroImage: '', content: '', seoTitle: '', seoDescription: '', isPublished: true });
            setModalOpen(true);
          }}
          className="btn-primary py-2"
        >
          <Plus className="h-4 w-4" /> Add Custom Page
        </button>
      }
    >
      {msg && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] text-emerald-800">{msg}</div>}
      <div className="space-y-6">
        <div className="card border-[#dce8ff] p-5">
          <h2 className="mb-3 text-[22px] font-bold text-[#102f68]">Website Pages</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
                <tr>
                  <th className="px-4 py-2.5">Title</th>
                  <th className="px-4 py-2.5">Slug</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {pages.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-semibold text-[#102f68]">{p.title}</td>
                    <td className="px-4 py-2.5 text-[12px] text-slate-500">/{p.slug}</td>
                    <td className="px-4 py-2.5">
                      <span className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${p.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {p.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(p._id);
                            setPageForm({
                              title: p.title,
                              slug: p.slug,
                              subtitle: p.subtitle || '',
                              heroImage: p.heroImage || '',
                              content: p.content || '',
                              seoTitle: p.seoTitle || '',
                              seoDescription: p.seoDescription || '',
                              isPublished: p.isPublished,
                            });
                            setModalOpen(true);
                          }}
                          className="rounded p-1.5 text-[#155eef] hover:bg-[#eef4ff]"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        {!p.isSystem && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (!confirm('Delete page?')) return;
                              await apiRequest(`/pages/${p._id}`, { method: 'DELETE' });
                              await loadPages();
                            }}
                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Header & Footer Config */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card space-y-4 border-[#dce8ff] p-5">
            <h2 className="text-[22px] font-bold text-[#102f68]">Header Menu & CTA</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-semibold">Header CTA Text</label>
                <input type="text" className="input-field" value={headerCfg?.ctaText || ''} onChange={(e) => setHeaderCfg({ ...headerCfg, ctaText: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold">Header CTA URL</label>
                <input type="text" className="input-field" value={headerCfg?.ctaUrl || ''} onChange={(e) => setHeaderCfg({ ...headerCfg, ctaUrl: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-slate-700">Navigation Items</span>
                <button
                  type="button"
                  onClick={() =>
                    setHeaderCfg({
                      ...headerCfg,
                      navItems: [...(headerCfg?.navItems || []), { label: 'New Link', url: '/courses', order: (headerCfg?.navItems?.length || 0) + 1, isVisible: true }],
                    })
                  }
                  className="text-[14px] font-semibold text-[#155eef] hover:underline"
                >
                  + Add Link
                </button>
              </div>
              {(headerCfg?.navItems || []).map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    className="input-field col-span-5 py-1.5 text-xs"
                    value={item.label}
                    onChange={(e) => {
                      const next = [...headerCfg.navItems];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setHeaderCfg({ ...headerCfg, navItems: next });
                    }}
                  />
                  <input
                    type="text"
                    className="input-field col-span-5 py-1.5 text-xs"
                    value={item.url}
                    onChange={(e) => {
                      const next = [...headerCfg.navItems];
                      next[idx] = { ...next[idx], url: e.target.value };
                      setHeaderCfg({ ...headerCfg, navItems: next });
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = headerCfg.navItems.filter((_, i) => i !== idx);
                      setHeaderCfg({ ...headerCfg, navItems: next });
                    }}
                    className="col-span-2 rounded border border-red-200 text-xs text-red-600"
                  >
                    Del
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="card space-y-4 border-[#dce8ff] p-5">
            <h2 className="text-[22px] font-bold text-[#102f68]">Footer Content</h2>
            <div>
              <label className="mb-1 block text-[12px] font-semibold">Footer Description</label>
              <textarea rows={3} className="input-field" value={footerCfg?.description || ''} onChange={(e) => setFooterCfg({ ...footerCfg, description: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold">Copyright Text</label>
              <input type="text" className="input-field" value={footerCfg?.copyrightText || ''} onChange={(e) => setFooterCfg({ ...footerCfg, copyrightText: e.target.value })} />
            </div>
            <button type="button" onClick={handleSaveHeaderFooter} className="btn-primary">
              <Save className="h-4 w-4" /> Save Header & Footer Settings
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">{editingId ? 'Edit Page' : 'Create Custom Page'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSavePage} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required placeholder="Page Title" className="input-field" value={pageForm.title} onChange={(e) => setPageForm({ ...pageForm, title: e.target.value })} />
                <input type="text" placeholder="Slug (e.g. scholarship)" className="input-field" value={pageForm.slug} onChange={(e) => setPageForm({ ...pageForm, slug: e.target.value })} />
              </div>
              <input type="text" placeholder="Subtitle" className="input-field" value={pageForm.subtitle} onChange={(e) => setPageForm({ ...pageForm, subtitle: e.target.value })} />
              <textarea rows={5} placeholder="Page Body Content" className="input-field" value={pageForm.content} onChange={(e) => setPageForm({ ...pageForm, content: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="SEO Title" className="input-field" value={pageForm.seoTitle} onChange={(e) => setPageForm({ ...pageForm, seoTitle: e.target.value })} />
                <input type="text" placeholder="SEO Description" className="input-field" value={pageForm.seoDescription} onChange={(e) => setPageForm({ ...pageForm, seoDescription: e.target.value })} />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input type="checkbox" checked={pageForm.isPublished} onChange={(e) => setPageForm({ ...pageForm, isPublished: e.target.checked })} /> Published
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
                <button type="submit" className="btn-primary">Save Page</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
