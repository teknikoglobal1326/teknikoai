'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { apiRequest, resolveMediaUrl, uploadSingleFile } from '@/services/api';

export interface FieldDef {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'checkbox' | 'date' | 'image' | 'tags';
  required?: boolean;
  options?: { label: string; value: string }[];
  placeholder?: string;
}

export interface ColumnDef {
  key: string;
  label: string;
  render?: (row: any) => React.ReactNode;
}

export function AdminCrudPage({
  title,
  subtitle,
  endpoint,
  fields,
  columns,
  defaultValues = {},
  allowCreate = true,
  allowDelete = true,
}: {
  title: string;
  subtitle: string;
  endpoint: string;
  fields: FieldDef[];
  columns: ColumnDef[];
  defaultValues?: Record<string, any>;
  allowCreate?: boolean;
  allowDelete?: boolean;
}) {
  const [items, setItems] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, any>>(defaultValues);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');
  const [error, setError] = useState('');

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50', includeInactive: 'true' });
      if (search) params.set('search', search);
      const res = await apiRequest<any[]>(`${endpoint}?${params.toString()}`);
      setItems(res.data || []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, search]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...defaultValues });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (row: any) => {
    setEditingId(row._id);
    const nextForm: Record<string, any> = { ...defaultValues };
    for (const f of fields) {
      let val = row[f.name];
      if (f.type === 'date' && val) {
        val = new Date(val).toISOString().split('T')[0];
      } else if (f.type === 'tags' && Array.isArray(val)) {
        val = val.join(', ');
      }
      nextForm[f.name] = val ?? (f.type === 'checkbox' ? false : '');
    }
    setForm(nextForm);
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload: Record<string, any> = { ...form };
      for (const f of fields) {
        if (f.type === 'number') payload[f.name] = Number(payload[f.name] || 0);
        if (f.type === 'tags' && typeof payload[f.name] === 'string') {
          payload[f.name] = payload[f.name]
            .split(',')
            .map((s: string) => s.trim())
            .filter(Boolean);
        }
      }
      if (editingId) {
        await apiRequest(`${endpoint}/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest(endpoint, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await fetchItems();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this record?')) return;
    try {
      await apiRequest(`${endpoint}/${id}`, { method: 'DELETE' });
      await fetchItems();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleImageUpload = async (fieldName: string, file?: File) => {
    if (!file) return;
    setUploadingField(fieldName);
    try {
      const url = await uploadSingleFile(file);
      setForm((prev) => ({ ...prev, [fieldName]: url }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploadingField('');
    }
  };

  return (
    <AdminShell
      title={title}
      subtitle={subtitle}
      actions={
        allowCreate && (
          <button type="button" onClick={openCreate} className="btn-primary py-2">
            <Plus className="h-4 w-4" /> Add New
          </button>
        )
      }
    >
      <div className="card border-[#dce8ff] p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#155eef]" />
            <input
              type="text"
              placeholder="Search records..."
              className="input-field py-2 pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="text-[12px] font-medium text-slate-500">{items.length} record(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} className="px-4 py-3 font-semibold">{c.label}</th>
                ))}
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-[14px] text-slate-500">
                    Loading...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-[14px] text-slate-500">
                    No records found.
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr key={row._id} className="hover:bg-[#f5f8ff]/60">
                    {columns.map((c) => (
                      <td key={c.key} className="px-4 py-3 text-[14px] text-slate-700">
                        {c.render ? c.render(row) : String(row[c.key] ?? '')}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          className="rounded p-1.5 text-[#155eef] hover:bg-[#eef4ff]"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        {allowDelete && (
                          <button
                            type="button"
                            onClick={() => handleDelete(row._id)}
                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">
                {editingId ? 'Edit Record' : 'Create New Record'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded p-1 text-[#102f68] hover:bg-[#eef4ff]">
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-[12px] text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              {fields.map((f) => (
                <div key={f.name}>
                  {f.type === 'checkbox' ? (
                    <label className="flex items-center gap-2 text-[14px] font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={Boolean(form[f.name])}
                        onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-300 text-[#155eef]"
                      />
                      {f.label}
                    </label>
                  ) : (
                    <>
                      <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                        {f.label} {f.required ? '*' : ''}
                      </label>
                      {f.type === 'textarea' ? (
                        <textarea
                          rows={4}
                          required={f.required}
                          placeholder={f.placeholder}
                          className="input-field"
                          value={form[f.name] ?? ''}
                          onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                        />
                      ) : f.type === 'select' ? (
                        <select
                          required={f.required}
                          className="input-field"
                          value={form[f.name] ?? ''}
                          onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                        >
                          {(f.options || []).map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      ) : f.type === 'image' ? (
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Image/Media URL or upload"
                              className="input-field"
                              value={form[f.name] ?? ''}
                              onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                            />
                            <label className="btn-outline shrink-0 cursor-pointer">
                              <Upload className="h-4 w-4" />
                              <span>{uploadingField === f.name ? '...' : 'Upload'}</span>
                              <input
                                type="file"
                                accept="image/*,video/*"
                                className="hidden"
                                onChange={(e) => handleImageUpload(f.name, e.target.files?.[0])}
                              />
                            </label>
                          </div>
                          {form[f.name] && (
                            <img
                              src={resolveMediaUrl(form[f.name])}
                              alt="Preview"
                              className="h-20 w-32 rounded-lg border border-slate-200 object-cover"
                            />
                          )}
                        </div>
                      ) : (
                        <input
                          type={f.type === 'tags' ? 'text' : f.type}
                          required={f.required}
                          placeholder={f.placeholder}
                          className="input-field"
                          value={form[f.name] ?? ''}
                          onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                        />
                      )}
                    </>
                  )}
                </div>
              ))}

              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
