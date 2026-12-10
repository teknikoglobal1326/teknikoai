'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest, resolveMediaUrl, uploadSingleFile } from '@/services/api';

const EMPTY_COURSE = {
  name: '',
  slug: '',
  category: '',
  trainer: '',
  duration: '',
  fees: 0,
  discountedFees: 0,
  level: 'Beginner',
  mode: 'Hybrid',
  shortDescription: '',
  fullDescription: '',
  thumbnail: '',
  eligibility: '12th Pass / Any Graduate',
  certificationInfo: 'Verified Completion Certificate',
  syllabusText: '',
  outcomesText: '',
  seoTitle: '',
  seoDescription: '',
  isFeatured: false,
  isActive: true,
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [trainers, setTrainers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<any>(EMPTY_COURSE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50', includeInactive: 'true' });
      if (search) params.set('search', search);
      if (catFilter !== 'all') params.set('category', catFilter);
      const [cRes, catRes, trRes] = await Promise.all([
        apiRequest<any[]>(`/courses?${params.toString()}`),
        apiRequest<any[]>('/categories?includeInactive=true'),
        apiRequest<any[]>('/trainers?limit=50'),
      ]);
      setCourses(cRes.data || []);
      setCategories(catRes.data || []);
      setTrainers(trRes.data || []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [search, catFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_COURSE, category: categories[0]?._id || '' });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (c: any) => {
    setEditingId(c._id);
    setForm({
      ...EMPTY_COURSE,
      ...c,
      category: typeof c.category === 'object' ? c.category?._id : c.category,
      trainer: typeof c.trainer === 'object' ? c.trainer?._id : c.trainer || '',
      syllabusText: (c.syllabus || []).join('\n'),
      outcomesText: (c.learningOutcomes || []).join('\n'),
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        fees: Number(form.fees || 0),
        discountedFees: Number(form.discountedFees || 0),
        trainer: form.trainer || undefined,
        syllabus: String(form.syllabusText || '').split('\n').map((s) => s.trim()).filter(Boolean),
        learningOutcomes: String(form.outcomesText || '').split('\n').map((s) => s.trim()).filter(Boolean),
      };
      delete payload.syllabusText;
      delete payload.outcomesText;

      if (editingId) {
        await apiRequest(`/courses/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await apiRequest('/courses', { method: 'POST', body: JSON.stringify(payload) });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c: any) => {
    await apiRequest(`/courses/${c._id}`, {
      method: 'PUT',
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    await loadData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this course permanently?')) return;
    await apiRequest(`/courses/${id}`, { method: 'DELETE' });
    await loadData();
  };

  return (
    <AdminShell
      title="Course Management"
      subtitle="Create, update, publish/unpublish courses, pricing, and syllabus"
      actions={
        <button type="button" onClick={openCreate} className="btn-primary py-2">
          <Plus className="h-4 w-4" /> Add Course
        </button>
      }
    >
      <div className="card p-4">
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#155eef]" />
            <input
              type="text"
              placeholder="Search courses..."
              className="input-field py-2 pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="input-field max-w-xs py-2" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
              <tr>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Duration / Mode</th>
                <th className="px-4 py-3">Fees (INR)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Loading courses...</td></tr>
              ) : courses.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#102f68]">{c.name}</div>
                    <div className="text-[12px] text-slate-500">/{c.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-[14px]">{c.category?.name || '—'}</td>
                  <td className="px-4 py-3 text-[14px]">{c.duration} • {c.mode}</td>
                  <td className="px-4 py-3 text-[14px]">
                    <span className="font-bold text-[#102f68]">₹{(c.discountedFees > 0 ? c.discountedFees : c.fees).toLocaleString('en-IN')}</span>
                    {c.discountedFees > 0 && <span className="ml-1 text-[12px] text-slate-400 line-through">₹{c.fees.toLocaleString('en-IN')}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(c)}
                      className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
                    >
                      {c.isActive ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button type="button" onClick={() => openEdit(c)} className="rounded p-1.5 text-[#155eef] hover:bg-[#eef4ff]"><Edit2 className="h-4 w-4" /></button>
                      <button type="button" onClick={() => handleDelete(c._id)} className="rounded p-1.5 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">{editingId ? 'Edit Course' : 'Create Course'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            {error && <div className="mb-3 rounded bg-red-50 p-2.5 text-xs text-red-700">{error}</div>}
            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Course Name *</label>
                  <input type="text" required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Slug (auto if blank)</label>
                  <input type="text" className="input-field" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Category *</label>
                  <select required className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    <option value="">Select Category</option>
                    {categories.map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Trainer</label>
                  <select className="input-field" value={form.trainer} onChange={(e) => setForm({ ...form, trainer: e.target.value })}>
                    <option value="">Unassigned</option>
                    {trainers.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Duration *</label>
                  <input type="text" required placeholder="e.g. 6 Months" className="input-field" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Regular Fee *</label>
                  <input type="number" required className="input-field" value={form.fees} onChange={(e) => setForm({ ...form, fees: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Discounted Fee</label>
                  <input type="number" className="input-field" value={form.discountedFees} onChange={(e) => setForm({ ...form, discountedFees: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Level</label>
                  <select className="input-field" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Mode</label>
                  <select className="input-field" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Offline">Offline</option>
                    <option value="Online">Online</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Course Thumbnail</label>
                <div className="flex gap-2">
                  <input type="text" className="input-field" value={form.thumbnail} onChange={(e) => setForm({ ...form, thumbnail: e.target.value })} />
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
                        setForm((p: any) => ({ ...p, thumbnail: url }));
                      }}
                    />
                  </label>
                </div>
                {form.thumbnail && <img src={resolveMediaUrl(form.thumbnail)} alt="" className="mt-2 h-16 rounded object-cover" />}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Short Description *</label>
                <textarea rows={2} required className="input-field" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Full Description *</label>
                <textarea rows={3} required className="input-field" value={form.fullDescription} onChange={(e) => setForm({ ...form, fullDescription: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Syllabus Topics (one per line)</label>
                  <textarea rows={3} className="input-field" value={form.syllabusText} onChange={(e) => setForm({ ...form, syllabusText: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Learning Outcomes (one per line)</label>
                  <textarea rows={3} className="input-field" value={form.outcomesText} onChange={(e) => setForm({ ...form, outcomesText: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">SEO Title</label>
                  <input type="text" className="input-field" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">SEO Description</label>
                  <input type="text" className="input-field" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
                </div>
              </div>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured on Homepage
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Published
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Course'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
