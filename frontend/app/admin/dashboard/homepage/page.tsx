
'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit2,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

import { AdminShell } from '@/components/admin/AdminShell';
import {
  apiRequest,
  resolveMediaUrl,
  uploadSingleFile,
} from '@/services/api';
import { useSettings } from '@/context/SettingsContext';
import { HomepageSection } from '@/types';

export default function AdminHomepagePage() {
  const { settings, refreshSettings, loading } = useSettings();

  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [banners, setBanners] = useState<any[]>([]);

  const [editingSectionIdx, setEditingSectionIdx] =
    useState<number | null>(null);

  const [sectionForm, setSectionForm] =
    useState<HomepageSection | null>(null);

  const [bannerModal, setBannerModal] = useState(false);

  const [editingBannerId, setEditingBannerId] =
    useState<string | null>(null);

  const [savingSections, setSavingSections] = useState(false);
  const [savingBanner, setSavingBanner] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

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

  useEffect(() => {
    setSections(
      [...(settings.homepageSections || [])].sort(
        (a, b) => a.order - b.order
      )
    );
  }, [settings]);

  // Load existing banners from the backend.
  const loadBanners = async () => {
    try {
      const res = await apiRequest<any[]>(
        '/banners?includeInactive=true&limit=20'
      );

      setBanners(res.data || []);
    } catch (err) {
      setError(
        (err as Error).message || 'Failed to load banners.'
      );
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  // Save homepage sections to the existing backend API.
  const persistSections = async (
    next: HomepageSection[]
  ): Promise<boolean> => {
    if (savingSections || loading) return false;

    setSavingSections(true);
    setError('');
    setMsg('');

    try {
      const ordered = next.map((section, index) => ({
        ...section,
        order: index + 1,
      }));

      const response = await apiRequest<HomepageSection[]>(
        '/settings/homepage-sections',
        {
          method: 'PUT',
          body: JSON.stringify({
            homepageSections: ordered,
          }),
        }
      );

      setSections(
        Array.isArray(response.data)
          ? [...response.data].sort(
              (a, b) => a.order - b.order
            )
          : ordered
      );

      await refreshSettings();

      setMsg('Homepage sections updated live!');

      return true;
    } catch (err) {
      setError(
        (err as Error).message ||
          'Failed to update homepage sections.'
      );

      return false;
    } finally {
      setSavingSections(false);
    }
  };

  // Move homepage sections up or down.
  const moveSection = async (
    idx: number,
    dir: -1 | 1
  ) => {
    const target = idx + dir;

    if (target < 0 || target >= sections.length) return;

    const copy = [...sections];

    [copy[idx], copy[target]] = [
      copy[target],
      copy[idx],
    ];

    await persistSections(copy);
  };

  // Open existing homepage section.
  const openSectionEditor = (
    section: HomepageSection,
    index: number
  ) => {
    setError('');
    setMsg('');

    setEditingSectionIdx(index);

    setSectionForm({
      ...section,
      items: (section.items || []).map((item) => ({
        ...item,
      })),
    });
  };

  // Update a statistic title or value.
  const updateStatistic = (
    index: number,
    field: 'title' | 'value',
    value: string
  ) => {
    setSectionForm((previous) => {
      if (!previous) return previous;

      const items = [...(previous.items || [])];

      if (!items[index]) return previous;

      items[index] = {
        ...items[index],
        [field]: value,
      };

      return {
        ...previous,
        items,
      };
    });
  };

  // Add a new statistic without hardcoded values.
  const addStatistic = () => {
    setSectionForm((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        items: [
          ...(previous.items || []),
          {
            title: '',
            value: '',
          },
        ],
      };
    });
  };

  // Remove a statistic.
  const removeStatistic = (index: number) => {
    setSectionForm((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        items: (previous.items || []).filter(
          (_, itemIndex) => itemIndex !== index
        ),
      };
    });
  };

  // Save the edited homepage section.
  const handleSaveSection = async () => {
    if (!sectionForm || savingSections) return;

    setError('');
    setMsg('');

    if (!sectionForm.title.trim()) {
      setError('Section title is required.');
      return;
    }

    if (sectionForm.type === 'stats') {
      const invalidItem = (sectionForm.items || []).some(
        (item) =>
          !item.title?.trim() ||
          !item.value?.trim()
      );

      if (invalidItem) {
        setError(
          'Please enter a title and value for every statistic.'
        );

        return;
      }
    }

    const updatedSection: HomepageSection = {
      ...sectionForm,
      title: sectionForm.title.trim(),
    };

    if (updatedSection.type === 'stats') {
      updatedSection.items = (
        updatedSection.items || []
      ).map((item) => ({
        ...item,
        title: item.title.trim(),
        value: (item.value || '').trim(),
      }));
    }

    const next = [...sections];

    if (editingSectionIdx === -1) {
      next.push(updatedSection);
    } else if (editingSectionIdx !== null) {
      const currentIndex = next.findIndex(
        (section) => section.key === updatedSection.key
      );

      if (currentIndex === -1) {
        setError(
          'This section is no longer available. Please reopen the editor.'
        );
        return;
      }

      next[currentIndex] = updatedSection;
    } else {
      return;
    }

    const success = await persistSections(next);

    if (success) {
      setSectionForm(null);
      setEditingSectionIdx(null);
    }
  };

  // Save existing or new banner.
  const handleSaveBanner = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (savingBanner || uploading) return;

    setSavingBanner(true);
    setError('');
    setMsg('');

    try {
      if (editingBannerId) {
        await apiRequest(
          `/banners/${editingBannerId}`,
          {
            method: 'PUT',
            body: JSON.stringify(bannerForm),
          }
        );
      } else {
        await apiRequest('/banners', {
          method: 'POST',
          body: JSON.stringify(bannerForm),
        });
      }

      setBannerModal(false);
      setMsg('Banner saved!');

      await loadBanners();
    } catch (err) {
      setError(
        (err as Error).message ||
          'Failed to save banner.'
      );
    } finally {
      setSavingBanner(false);
    }
  };

  // Upload banner image using existing API.
  const handleBannerUpload = async (file: File) => {
    setUploading(true);
    setError('');

    try {
      const url = await uploadSingleFile(file);

      setBannerForm((previous) => ({
        ...previous,
        desktopImage: url,
        mobileImage: url,
      }));
    } catch (err) {
      setError(
        (err as Error).message ||
          'Failed to upload image.'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <AdminShell
      title="Homepage & Banner Management"
      subtitle="Manage homepage sections, statistics and hero banners"
    >
      {msg && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] text-emerald-800">
          {msg}
        </div>
      )}

      {error && !sectionForm && !bannerModal && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* ================= HERO BANNERS ================= */}

        <div className="card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-[#102f68]">
              Hero Banners
            </h2>

            <button
              type="button"
              onClick={() => {
                setError('');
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
              <Plus className="h-4 w-4" />
              Add Banner
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {banners.map((banner) => (
              <div
                key={banner._id}
                className="flex items-center justify-between gap-4 rounded-xl border p-4"
              >
                <div className="flex items-center gap-3">
                  {banner.desktopImage && (
                    <img
                      src={resolveMediaUrl(
                        banner.desktopImage
                      )}
                      alt={banner.heading || 'Banner'}
                      className="h-14 w-20 rounded object-cover"
                    />
                  )}

                  <div>
                    <div className="text-[16px] font-bold text-[#102f68]">
                      {banner.heading}
                    </div>

                    <div className="text-[12px] text-slate-500">
                      Order: {banner.order} •{' '}
                      {banner.isActive
                        ? 'Active'
                        : 'Inactive'}
                    </div>
                  </div>
                </div>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    title="Edit banner"
                    onClick={() => {
                      setError('');
                      setEditingBannerId(banner._id);
                      setBannerForm(banner);
                      setBannerModal(true);
                    }}
                    className="rounded p-1.5 text-[#155eef] hover:bg-[#eef4ff]"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    title="Delete banner"
                    onClick={async () => {
                      if (!confirm('Delete banner?')) {
                        return;
                      }

                      try {
                        setError('');

                        await apiRequest(
                          `/banners/${banner._id}`,
                          {
                            method: 'DELETE',
                          }
                        );

                        setMsg('Banner deleted.');
                        await loadBanners();
                      } catch (err) {
                        setError((err as Error).message);
                      }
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

        {/* ================= HOMEPAGE SECTIONS ================= */}

        <div className="card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-[#102f68]">
                Homepage Sections
              </h2>

              <p className="mt-1 text-[14px] text-slate-500">
                Manage content, live ordering and visibility.
              </p>
            </div>

            <button
              type="button"
              disabled={loading || savingSections}
              onClick={() => {
                setError('');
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
                  items: [],
                });
              }}
              className="btn-outline py-1.5 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Add Custom Section
            </button>
          </div>

          {loading && (
            <p className="py-4 text-[14px] text-slate-500">
              Loading homepage sections...
            </p>
          )}

          <div className="divide-y">
            {sections.map((sec, idx) => (
              <div
                key={sec.key}
                className="py-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#eef4ff] px-2 py-0.5 text-[12px] font-bold uppercase text-[#102f68]">
                        {sec.type}
                      </span>

                      <span className="text-[16px] font-bold text-[#102f68]">
                        {sec.title}
                      </span>
                    </div>

                    <div className="mt-1 text-[12px] text-slate-500">
                      {sec.subtitle}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={savingSections}
                      onClick={async () => {
                        const next = [...sections];

                        next[idx] = {
                          ...next[idx],
                          enabled: !next[idx].enabled,
                        };

                        await persistSections(next);
                      }}
                      className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                        sec.enabled
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {sec.enabled ? 'Enabled' : 'Disabled'}
                    </button>

                    <button
                      type="button"
                      title="Move up"
                      disabled={
                        idx === 0 || savingSections
                      }
                      onClick={() => moveSection(idx, -1)}
                      className="rounded border p-1.5 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Move down"
                      disabled={
                        idx === sections.length - 1 ||
                        savingSections
                      }
                      onClick={() => moveSection(idx, 1)}
                      className="rounded border p-1.5 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Edit section"
                      disabled={savingSections}
                      onClick={() =>
                        openSectionEditor(sec, idx)
                      }
                      className="rounded p-1.5 text-[#155eef] hover:bg-[#eef4ff]"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>

                    {sec.type === 'custom' && (
                      <button
                        type="button"
                        title="Delete section"
                        disabled={savingSections}
                        onClick={() => {
                          if (
                            !confirm(
                              'Delete this custom section?'
                            )
                          ) {
                            return;
                          }

                          persistSections(
                            sections.filter(
                              (_, i) => i !== idx
                            )
                          );
                        }}
                        className="rounded p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Dynamic statistics preview */}

                {sec.type === 'stats' && (
                  <div className="mt-4">
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                      {(sec.items || []).map(
                        (item, itemIndex) => (
                          <div
                            key={itemIndex}
                            className="rounded-lg border border-[#e2e8f0] bg-[#f5f8ff] p-4 text-center"
                          >
                            <div className="text-[24px] font-bold text-[#155eef]">
                              {item.value}
                            </div>

                            <div className="mt-1 text-[14px] font-medium text-[#102f68]">
                              {item.title}
                            </div>
                          </div>
                        )
                      )}
                    </div>

                    {!sec.items?.length && (
                      <p className="text-[14px] text-slate-500">
                        No statistics configured.
                      </p>
                    )}

                    <button
                      type="button"
                      disabled={savingSections}
                      onClick={() =>
                        openSectionEditor(sec, idx)
                      }
                      className="btn-outline mt-4"
                    >
                      <Edit2 className="h-4 w-4" />
                      Edit Statistics
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= EDIT SECTION MODAL ================= */}

      {sectionForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="font-bold text-[#102f68]">
                {sectionForm.type === 'stats'
                  ? 'Edit Homepage Statistics'
                  : 'Edit Homepage Section'}
              </h2>

              <button
                type="button"
                disabled={savingSections}
                onClick={() => {
                  setSectionForm(null);
                  setEditingSectionIdx(null);
                  setError('');
                }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-[14px] text-red-700">
                {error}
              </div>
            )}

            <fieldset
              disabled={savingSections}
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                  Section Title
                </label>

                <input
                  type="text"
                  placeholder="Title"
                  className="input-field"
                  value={sectionForm.title}
                  onChange={(e) =>
                    setSectionForm({
                      ...sectionForm,
                      title: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                  Subtitle
                </label>

                <input
                  type="text"
                  placeholder="Subtitle"
                  className="input-field"
                  value={sectionForm.subtitle || ''}
                  onChange={(e) =>
                    setSectionForm({
                      ...sectionForm,
                      subtitle: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  rows={3}
                  placeholder="Description"
                  className="input-field"
                  value={sectionForm.description || ''}
                  onChange={(e) =>
                    setSectionForm({
                      ...sectionForm,
                      description: e.target.value,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="CTA Text"
                  className="input-field"
                  value={sectionForm.ctaText || ''}
                  onChange={(e) =>
                    setSectionForm({
                      ...sectionForm,
                      ctaText: e.target.value,
                    })
                  }
                />

                <input
                  type="text"
                  placeholder="CTA URL"
                  className="input-field"
                  value={sectionForm.ctaUrl || ''}
                  onChange={(e) =>
                    setSectionForm({
                      ...sectionForm,
                      ctaUrl: e.target.value,
                    })
                  }
                />
              </div>

              {/* ============ NEW STATISTICS EDITOR ============ */}

              {sectionForm.type === 'stats' && (
                <div className="rounded-xl border border-[#dce8ff] bg-[#f8faff] p-4">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[#102f68]">
                        Statistics
                      </h3>

                      <p className="mt-1 text-[12px] text-slate-500">
                        Manage the titles and values displayed
                        on the public homepage.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={addStatistic}
                      className="btn-outline"
                    >
                      <Plus className="h-4 w-4" />
                      Add Statistic
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(sectionForm.items || []).map(
                      (item, index) => (
                        <div
                          key={index}
                          className="rounded-lg border bg-white p-4"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <span className="text-[14px] font-semibold text-[#102f68]">
                              Statistic {index + 1}
                            </span>

                            <button
                              type="button"
                              title="Remove statistic"
                              onClick={() =>
                                removeStatistic(index)
                              }
                              className="rounded p-2 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor={`stat-title-${index}`}
                                className="mb-1 block text-[12px] font-semibold text-slate-700"
                              >
                                Statistic Title
                              </label>

                              <input
                                id={`stat-title-${index}`}
                                type="text"
                                className="input-field"
                                placeholder="Enter statistic title"
                                value={item.title || ''}
                                onChange={(e) =>
                                  updateStatistic(
                                    index,
                                    'title',
                                    e.target.value
                                  )
                                }
                              />
                            </div>

                            <div>
                              <label
                                htmlFor={`stat-value-${index}`}
                                className="mb-1 block text-[12px] font-semibold text-slate-700"
                              >
                                Statistic Value
                              </label>

                              <input
                                id={`stat-value-${index}`}
                                type="text"
                                className="input-field"
                                placeholder="Enter statistic value"
                                value={item.value || ''}
                                onChange={(e) =>
                                  updateStatistic(
                                    index,
                                    'value',
                                    e.target.value
                                  )
                                }
                              />
                            </div>
                          </div>
                        </div>
                      )
                    )}

                    {!sectionForm.items?.length && (
                      <div className="rounded-lg border border-dashed p-5 text-center text-[14px] text-slate-500">
                        No statistics added. Click Add Statistic
                        to create one.
                      </div>
                    )}
                  </div>

                  {/* Live preview before saving */}

                  {!!sectionForm.items?.length && (
                    <div className="mt-5">
                      <h4 className="mb-3 text-[16px] font-semibold text-[#102f68]">
                        Preview
                      </h4>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {sectionForm.items.map(
                          (item, index) => (
                            <div
                              key={index}
                              className="rounded-lg border border-[#e2e8f0] bg-white p-3 text-center"
                            >
                              <div className="break-words text-[24px] font-bold text-[#155eef]">
                                {item.value || '—'}
                              </div>

                              <div className="mt-1 break-words text-[14px] font-medium text-[#102f68]">
                                {item.title || 'Title'}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  disabled={savingSections}
                  onClick={() => {
                    setSectionForm(null);
                    setEditingSectionIdx(null);
                    setError('');
                  }}
                  className="btn-outline"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={savingSections}
                  onClick={handleSaveSection}
                  className="btn-primary disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />

                  {savingSections
                    ? 'Saving...'
                    : sectionForm.type === 'stats'
                      ? 'Save Statistics'
                      : 'Save Section'}
                </button>
              </div>
            </fieldset>
          </div>
        </div>
      )}

      {/* ================= BANNER MODAL ================= */}

      {bannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="font-bold text-[#102f68]">
                {editingBannerId
                  ? 'Edit Banner'
                  : 'Add Banner'}
              </h2>

              <button
                type="button"
                disabled={savingBanner || uploading}
                onClick={() => {
                  setBannerModal(false);
                  setError('');
                }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-[14px] text-red-700">
                {error}
              </div>
            )}

            <form
              onSubmit={handleSaveBanner}
              className="space-y-3"
            >
              <fieldset
                disabled={savingBanner || uploading}
                className="space-y-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Banner Internal Title"
                  className="input-field"
                  value={bannerForm.title}
                  onChange={(e) =>
                    setBannerForm({
                      ...bannerForm,
                      title: e.target.value,
                    })
                  }
                />

                <input
                  type="text"
                  placeholder="Badge Text"
                  className="input-field"
                  value={bannerForm.badgeText}
                  onChange={(e) =>
                    setBannerForm({
                      ...bannerForm,
                      badgeText: e.target.value,
                    })
                  }
                />

                <input
                  type="text"
                  required
                  placeholder="Main Heading"
                  className="input-field"
                  value={bannerForm.heading}
                  onChange={(e) =>
                    setBannerForm({
                      ...bannerForm,
                      heading: e.target.value,
                    })
                  }
                />

                <textarea
                  rows={3}
                  placeholder="Description"
                  className="input-field"
                  value={bannerForm.description}
                  onChange={(e) =>
                    setBannerForm({
                      ...bannerForm,
                      description: e.target.value,
                    })
                  }
                />

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Desktop Image URL"
                    className="input-field"
                    value={bannerForm.desktopImage}
                    onChange={(e) =>
                      setBannerForm({
                        ...bannerForm,
                        desktopImage: e.target.value,
                      })
                    }
                  />

                  <label className="btn-outline shrink-0 cursor-pointer">
                    <Upload className="h-4 w-4" />

                    {uploading ? 'Uploading...' : 'Upload'}

                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];

                        if (!file) return;

                        await handleBannerUpload(file);
                      }}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Primary CTA Text"
                    className="input-field"
                    value={bannerForm.ctaText}
                    onChange={(e) =>
                      setBannerForm({
                        ...bannerForm,
                        ctaText: e.target.value,
                      })
                    }
                  />

                  <input
                    type="text"
                    placeholder="Primary CTA URL"
                    className="input-field"
                    value={bannerForm.ctaUrl}
                    onChange={(e) =>
                      setBannerForm({
                        ...bannerForm,
                        ctaUrl: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    placeholder="Order"
                    className="input-field"
                    value={bannerForm.order}
                    onChange={(e) =>
                      setBannerForm({
                        ...bannerForm,
                        order: Number(e.target.value),
                      })
                    }
                  />

                  <label className="flex items-center gap-2 text-[12px] font-semibold">
                    <input
                      type="checkbox"
                      checked={bannerForm.isActive}
                      onChange={(e) =>
                        setBannerForm({
                          ...bannerForm,
                          isActive: e.target.checked,
                        })
                      }
                    />

                    Active
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={savingBanner || uploading}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  {savingBanner
                    ? 'Saving Banner...'
                    : 'Save Banner'}
                </button>
              </fieldset>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
