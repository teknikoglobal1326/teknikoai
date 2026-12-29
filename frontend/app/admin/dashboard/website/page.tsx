'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Edit2, ExternalLink, Plus, Save, Trash2, Upload, X, ImagePlus, Maximize2, Minimize2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest, uploadSingleFile } from '@/services/api';
import { CMS_PAGES_CHANGED, cmsPageUrl, isValidCustomSlug, listCmsPages, slugifyPage, type CmsPage } from '@/services/cmsPages';
import type { PageContent, WebsiteSettings } from '@/types';
import { useSettings } from '@/context/SettingsContext';
import { CmsImage, type CmsImageKind } from '@/components/CmsImage';
import { swapCmsItems, getCmsBlocks, moveCmsBlock, splitCmsSection } from '@/components/public/CmsPageLayout';
import WebsitePreviewFrame, { type PreviewMode } from '@/components/page-builder/WebsitePreviewFrame';
import VisualPageBuilder from '@/components/page-builder/VisualPageBuilder';
import { emptyDesign, importLegacy } from '@/components/page-builder/designUtils';
import { isVisualDesign, isPublishableDesign } from '@/types/visualDesign';
import LegacyColorEditor from '@/components/page-builder/LegacyColorEditor';
import TextTypographyEditor from '@/components/page-builder/TextTypographyEditor';
import {ColorPaletteProvider} from '@/components/page-builder/ColorPalette';
import {remapTypography,moveSectionKey,moveCardKey} from '@/components/page-builder/textTypography';
import ImageLayoutEditor from '@/components/page-builder/ImageLayoutEditor';
import {LEGACY_COLORS,type TextStyle,type LegacyImageStyle} from '@/types/visualDesign';


const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
const IMAGE_LIMIT = 15 * 1024 * 1024;
const IMAGE_GUIDANCE: Record<CmsImageKind, string> = {
  hero: 'Recommended 1600 × 700 px. Wide banner; edges may be cropped on mobile.',
  section: 'Recommended 1200 × 800 px or larger. The full image remains visible.',
  card: 'Recommended 800 × 450 px. Cards use a consistent 16:9 image area.',
};

function ImageEditor({ label, value, alt, kind, busy, disabled, error, onChange, onUpload, previewField, layout, onLayout, onGalleryUpload }: {
  label: string;
  previewField?: string;
  layout?: LegacyImageStyle;
  onGalleryUpload?: (file: File, apply:(url:string)=>void)=>void;
  onLayout?: (next: LegacyImageStyle | null) => void;
  value?: string;
  alt: string;
  kind: CmsImageKind;
  busy: boolean;
  disabled: boolean;
  error?: string;
  onChange: (url: string) => void;
  onUpload: (file: File) => void;
}) {
  const id = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-3 rounded-xl border border-[#dce8ff] bg-white p-3 sm:p-4">
      <div>
        <label htmlFor={id} className="text-[14px] font-semibold text-[#102f68]">{label}</label>
        <p className="mt-1 text-[12px] text-slate-500">{IMAGE_GUIDANCE[kind]}</p>
      </div>
      {value?.trim() ? (
        <div className={kind === 'card' ? 'max-w-sm overflow-hidden rounded-lg border' : 'overflow-hidden rounded-lg border'}>
          <CmsImage url={value} alt={alt} kind={kind} layout={layout} />
        </div>
      ) : (
        <div className="flex min-h-[100px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#cbd5e1] bg-slate-50 p-4 text-[12px] text-slate-500">
          <ImagePlus className="h-7 w-7 text-slate-400" aria-hidden="true" />
          No image selected (optional)
        </div>
      )}
      <input id={id} data-preview-field={previewField} className="input-field" value={value || ''} disabled={disabled} placeholder="Paste image URL or upload a file" onChange={e => onChange(e.target.value)} />
      <div className="flex flex-wrap items-center gap-2">
        <input ref={fileInput} type="file" accept={IMAGE_TYPES.join(',')} className="hidden" disabled={disabled} onChange={e => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = '';
          if (file) onUpload(file);
        }} />
        <button type="button" className="btn-outline disabled:opacity-50" disabled={disabled} onClick={() => fileInput.current?.click()}>
          <Upload className="h-4 w-4" />{busy ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}
        </button>
        {value && <button type="button" className="btn-outline text-red-600 disabled:opacity-50" disabled={disabled} onClick={() => onChange('')}><Trash2 className="h-4 w-4" /> Remove image</button>}
      </div>
      {value?.trim() && onLayout && <ImageLayoutEditor value={layout} onChange={onLayout} disabled={disabled} onGalleryUpload={onGalleryUpload}/>}
      <p className="text-[12px] text-slate-500">JPG, PNG, WebP, GIF or SVG · maximum 15 MB. Changes to the page are applied when saved.</p>
      {error && <p role="alert" className="text-[12px] text-red-700">{error}</p>}
      {busy && <p role="status" className="text-[12px] font-medium text-[#155eef]">Uploading image to the server…</p>}
    </div>
  );
}

export default function AdminWebsiteManagementPage() {
  const { settings, refreshSettings } = useSettings();
  type PageForm = Omit<PageContent, '_id'>;
  const blankPage = (): PageForm => ({ title: '', slug: '', subtitle: '', heroImage: '', content: '', sections: [], seoTitle: '', seoDescription: '', isPublished: false });
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [visualMode, setVisualMode] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pageForm, setPageForm] = useState<PageForm>(blankPage);
  const [slugEdited, setSlugEdited] = useState(false);
  const [focusBlock, setFocusBlock] = useState<{ index: number; kind: 'text' | 'image' | 'cards' } | null>(null);
  const [previewMode, setPreviewMode] = useState<PreviewMode>('desktop');
  const [arrangePreview, setArrangePreview] = useState(false);
  const [widePreview, setWidePreview] = useState(false);
  const [actualPreviewSize, setActualPreviewSize] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const statusLock = useRef(false);
  const [uploadTarget, setUploadTarget] = useState<string | null>(null);
  const [imageError, setImageError] = useState<{ target: string; message: string } | null>(null);
  const uploadLock = useRef(false);
  const uploading = uploadTarget !== null;
  const [loadingPages, setLoadingPages] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [search, setSearch] = useState('');
  const [addToHeader, setAddToHeader] = useState(true);
  const [headerCfg, setHeaderCfg] = useState(settings.headerConfig);
  const [footerCfg, setFooterCfg] = useState(settings.footerConfig);
  const [msg, setMsg] = useState('');

  const loadPages = async () => {
    setLoadingPages(true);
    try { const data = await listCmsPages(); setPages(data); return data; }
    catch (err) { setError((err as Error).message); return null; }
    finally { setLoadingPages(false); }
  };

  const openEdit = (p: CmsPage) => {
    setEditingId(p._id); setVisualMode(isVisualDesign(p.visualDesign) && !p.visualDesign.legacyAppearance);
    setPreviewMode('desktop'); setWidePreview(false); setActualPreviewSize(false); setArrangePreview(false);
    setPageForm({ title: p.title, slug: p.slug, subtitle: p.subtitle || '', heroImage: p.heroImage || '', content: p.content || '', sections: (p.sections || []).map(sec => ({ ...sec, items: (sec.items || []).map(item => ({ ...item })) })), seoTitle: p.seoTitle || '', seoDescription: p.seoDescription || '', isPublished: p.isPublished, visualDesign: isVisualDesign(p.visualDesign) ? p.visualDesign : undefined });
    setAddToHeader(false); setSlugEdited(true); setFormError(''); setImageError(null); setModalOpen(true);
  };

  useEffect(() => {
    loadPages().then(data => {
      const id = new URLSearchParams(window.location.search).get('edit');
      const match = data?.find(p => p._id === id);
      if (match) openEdit(match);
    });
  }, []);

  useEffect(() => { setHeaderCfg(settings.headerConfig); setFooterCfg(settings.footerConfig); }, [settings]);

  const announce = () => window.dispatchEvent(new Event(CMS_PAGES_CHANGED));
  const addHeaderLink = async (page: CmsPage) => {
    const { data: latest } = await apiRequest<WebsiteSettings>('/settings');
    const header = latest.headerConfig;
    if (!header) throw new Error('Header settings are unavailable.');
    const url = cmsPageUrl(page);
    const navItems = [...(header.navItems || [])];
    const index = navItems.findIndex(item => item.url === url || item.url === `/pages/${page.slug}`);
    if (index >= 0) navItems[index] = { ...navItems[index], isVisible: true };
    else navItems.push({ label: page.title, url, isVisible: true, order: Math.max(0, ...navItems.map(item => item.order || 0)) + 1 });
    await apiRequest('/settings', { method: 'PUT', body: JSON.stringify({ headerConfig: { ...header, navItems } }) });
    await refreshSettings();
  };

  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || uploading || uploadLock.current) return;
    setFormError(''); setError(''); setMsg('');
    const slug = editingId ? pageForm.slug : slugifyPage(pageForm.slug);
    if (!pageForm.title.trim()) { setFormError('Page title is required.'); return; }
    if (!editingId && !isValidCustomSlug(slug)) { setFormError('Choose a valid, unused URL slug that does not conflict with an existing website route.'); return; }
    if (pages.some(p => p.slug === slug && p._id !== editingId)) { setFormError('This URL is already in use.'); return; }
    if (pageForm.visualDesign && !isVisualDesign(pageForm.visualDesign)) { setFormError('The visual design is invalid or too large. Check image and link URLs, sizes and the 150-element limit.'); return; }
    if (pageForm.visualDesign && pageForm.isPublished && !isPublishableDesign(pageForm.visualDesign)) { setFormError('Add at least one visual element before publishing.'); return; }
    setSaving(true);
    try {
      if (pageForm.visualDesign !== undefined) {
        try { const check = await apiRequest<{version:number;styleRevision?:number}>('/pages/visual-builder-capabilities'); if (check.data?.version !== 1 || (check.data?.styleRevision ?? 0) < (pageForm.visualDesign?.legacyTypography || pageForm.visualDesign?.elements.some(el=>el.style.textParts||Object.values(el.styles||{}).some(st=>st?.textParts)) ? 4 : pageForm.visualDesign?.legacyAppearance ? 3 : 2)) throw new Error('Unsupported version'); } catch { throw new Error('The live backend does not support the updated visual styling yet. Deploy the latest backend visual-builder files before saving these colors or designs.'); }
      }
      const result = await apiRequest<CmsPage>(editingId ? `/pages/${editingId}` : '/pages', { method: editingId ? 'PUT' : 'POST', body: JSON.stringify({ ...pageForm, title: pageForm.title.trim(), slug }) });
      const saved = result.data;
      if (pageForm.visualDesign && (!isVisualDesign(saved?.visualDesign) || JSON.stringify(saved.visualDesign)!==JSON.stringify(pageForm.visualDesign))) throw new Error('The server did not return a saved visual design. Check the deployed backend before retrying.');
      setModalOpen(false); setMsg('Page saved successfully.');
      window.history.replaceState(window.history.state, '', window.location.pathname);
      await loadPages(); announce();
      if (addToHeader && saved.isPublished) {
        try { await addHeaderLink(saved); setMsg('Page published and added to the header menu.'); }
        catch (err) { setError(`Page saved, but the header link could not be added: ${(err as Error).message}. Use Add to menu to retry.`); }
      }
    } catch (err) { setFormError((err as Error).message); }
    finally { setSaving(false); }
  };

  // Change only the publication status; leave content and images untouched.
  const togglePageStatus = async (page: CmsPage) => {
    if (saving || loadingPages || statusLock.current) return;
    const nextPublished = !page.isPublished;
    statusLock.current = true;
    setSaving(true);
    setUpdatingStatusId(page._id);
    setError('');
    setMsg('');
    try {
      const { data: updated } = await apiRequest<CmsPage>(`/pages/${page._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isPublished: nextPublished }),
      });
      if (!updated || updated._id !== page._id || updated.isPublished !== nextPublished) {
        throw new Error('The server did not confirm the new status. Please refresh the page and try again.');
      }
      setPages(previous => previous.map(p => p._id === page._id ? { ...p, ...updated } : p));
      announce();
      setMsg(`${page.title} ${nextPublished ? 'published successfully.' : 'moved to draft.'}`);
    } catch (err) {
      setError(`Could not update page status: ${(err as Error).message}`);
    } finally {
      statusLock.current = false;
      setUpdatingStatusId(null);
      setSaving(false);
    }
  };

  const handleSaveHeaderFooter = async () => {
    setError(''); setMsg('');
    try {
      await apiRequest('/settings', { method: 'PUT', body: JSON.stringify({ headerConfig: headerCfg, footerConfig: footerCfg }) });
      await refreshSettings(); setMsg('Header & Footer navigation updated!');
    } catch (err) { setError((err as Error).message); }
  };
  const setField = <K extends keyof PageForm,>(key: K, value: PageForm[K]) => setPageForm(old => ({ ...old, [key]: value }));
  const updateSection = (index: number, patch: Partial<PageContent['sections'][number]>) => setPageForm(old => ({ ...old, sections: old.sections.map((sec, i) => i === index ? { ...sec, ...patch } : sec) }));
  const updateItem = (si: number, ii: number, patch: Partial<NonNullable<PageContent['sections'][number]['items']>[number]>) => setPageForm(old => ({ ...old, sections: old.sections.map((sec, i) => i === si ? { ...sec, items: (sec.items || []).map((item, j) => j === ii ? { ...item, ...patch } : item) } : sec) }));
  const focusPreviewField = (field: string) => {
    if (saving || uploading) return;
    setWidePreview(false);
    requestAnimationFrame(() => {
      const input = Array.from(document.querySelectorAll<HTMLElement>('[data-preview-field]')).find(el => el.dataset.previewField === field);
      input?.scrollIntoView({block:'center',behavior:'smooth'});
      input?.focus({preventScroll:true});
    });
  };
  const editTextStyle = (key:string,patch:TextStyle|null) => setPageForm(old=>{
    if(old.visualDesign && !old.visualDesign.legacyAppearance)return old;
    const design=old.visualDesign||{...emptyDesign(),legacyAppearance:{}};
    const styles={...design.legacyTypography};
    if(patch===null)delete styles[key];else styles[key]={...styles[key],...patch};
    return {...old,visualDesign:{...design,legacyTypography:styles}};
  });
  const editImageLayout = (key:string, next:LegacyImageStyle|null) => setPageForm(old=>{
    if(old.visualDesign && !old.visualDesign.legacyAppearance)return old;
    const design=old.visualDesign||{...emptyDesign(),legacyAppearance:{}};
    const legacyImages={...design.legacyImages};
    if(next===null)delete legacyImages[key];else legacyImages[key]=next;
    return {...old,visualDesign:{...design,legacyImages}};
  });
  const imageLayoutProps = (key:string) => (!pageForm.visualDesign||pageForm.visualDesign.legacyAppearance) ? {layout:pageForm.visualDesign?.legacyImages?.[key],onLayout:(next:LegacyImageStyle|null)=>editImageLayout(key,next),onGalleryUpload:(file:File,apply:(url:string)=>void)=>void upload(key,file,apply)} : {};
  const textEditor = (key:string,label:string,size:number,weight:number,colorKey:keyof typeof LEGACY_COLORS,defaultColor?:string) => (!pageForm.visualDesign||pageForm.visualDesign.legacyAppearance) ? <TextTypographyEditor label={label} value={pageForm.visualDesign?.legacyTypography?.[key]} defaults={{font:'Roboto',size,weight,color:pageForm.visualDesign?.legacyAppearance?.[colorKey]??defaultColor??LEGACY_COLORS[colorKey]}} onChange={patch=>editTextStyle(key,patch)} onReset={()=>editTextStyle(key,null)}/> : null;
  const removeSection = (index:number) => setPageForm(old=>remapTypography({...old,sections:old.sections.filter((_,i)=>i!==index)},key=>moveSectionKey(key,(i,rest)=>i===index?null:`section.${i>index?i-1:i}.${rest}`)));
  const removeCard = (section:number,index:number) => setPageForm(old=>remapTypography({...old,sections:old.sections.map((sec,i)=>i===section?{...sec,items:(sec.items||[]).filter((_,j)=>j!==index)}:sec)},key=>moveCardKey(key,section,i=>i===index?null:i>index?i-1:i)));
  const moveBlockTo = (from: number, to: number) => {
    if (saving || uploading || uploadLock.current) return;
    setImageError(null);
    setPageForm(old => moveCmsBlock(old, from, to));
  };
  const moveSection = (index: number, direction: number) => {
    const blockIndex = getCmsBlocks(pageForm).findIndex(block => block.kind === 'section' && block.index === index);
    moveBlockTo(blockIndex, blockIndex + direction);
  };
  const splitSection = (index: number) => {
    if (saving || uploading || uploadLock.current) return;
    setImageError(null);
    setPageForm(old => splitCmsSection(old, index));
  };
  const addContentBlock = (kind: 'text' | 'image' | 'cards') => {
    if (saving || uploading || uploadLock.current) return;
    const section = { heading: '', body: '', image: '', items: kind === 'cards' ? [{ title: '', description: '', image: '', meta: '', tag: '' }] : [] };
    setWidePreview(false);
    setFocusBlock({ index: pageForm.sections.length, kind });
    setPageForm(old => ({ ...old, sections: [...old.sections, section] }));
  };
  useEffect(() => {
    if (!focusBlock) return;
    const node = document.getElementById(`cms-edit-section-${focusBlock.index}`);
    node?.scrollIntoView({ block: 'nearest' });
    const field = focusBlock.kind === 'text' ? node?.querySelector('textarea') : focusBlock.kind === 'image' ? node?.querySelector<HTMLInputElement>('input[placeholder="Paste image URL or upload a file"]') : node?.querySelector<HTMLInputElement>('[data-card-title]');
    field?.focus({ preventScroll: true });
    setFocusBlock(null);
  }, [focusBlock]);
  const moveCardTo = (section: number, from: number, to: number) => {
    if (saving || uploading || uploadLock.current) return;
    setImageError(null);
    setPageForm(old => remapTypography({ ...old, sections: old.sections.map((sec, i) => i === section ? { ...sec, items: swapCmsItems(sec.items || [], from, to) } : sec) },key=>moveCardKey(key,section,i=>i===from?to:i===to?from:i)));
  };
  const upload = async (target: string, file: File, apply: (url: string) => void) => {
    if (saving || uploadLock.current) return;
    setFormError('');
    setImageError(null);
    if (!IMAGE_TYPES.includes(file.type)) { setImageError({ target, message: 'Choose a JPG, PNG, WebP, GIF or SVG image.' }); return; }
    if (!file.size || file.size > IMAGE_LIMIT) { setImageError({ target, message: 'Choose a non-empty image up to 15 MB.' }); return; }
    uploadLock.current = true;
    setUploadTarget(target);
    try {
      const url = await uploadSingleFile(file);
      if (!url?.trim()) throw new Error('The server did not return an image URL.');
      apply(url);
    } catch (err) { setImageError({ target, message: `Image upload failed: ${(err as Error).message}` }); }
    finally { uploadLock.current = false; setUploadTarget(null); }
  };
  const closeModal = () => { if (saving || uploading || uploadLock.current) return; setModalOpen(false); window.history.replaceState(window.history.state, '', window.location.pathname); };

  return (
    <AdminShell
      title="Website Management"
      subtitle="Manage dynamic CMS pages, header navigation menu, and footer links"
      actions={
        <button
          type="button"
          disabled={saving || loadingPages}
          onClick={() => {
            setEditingId(null); setVisualMode(true);
            setPreviewMode('desktop'); setWidePreview(false); setActualPreviewSize(false); setArrangePreview(false);
            setPageForm({ ...blankPage(), visualDesign: emptyDesign() }); setSlugEdited(false); setAddToHeader(true); setFormError(''); setImageError(null);
            setModalOpen(true);
          }}
          className="btn-primary py-2"
        >
          <Plus className="h-4 w-4" /> Add Custom Page
        </button>
      }
    >
      {msg && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] text-emerald-800">{msg}</div>}
      {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</div>}
      <div className="space-y-6">
        <div className="card border-[#dce8ff] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold text-[#102f68]">Website Pages ({pages.length})</h2><input className="input-field max-w-xs" placeholder="Search website pages" value={search} onChange={e => setSearch(e.target.value)} /></div>
          {loadingPages && <p className="mb-3 text-slate-500">Loading website pages…</p>}
          {!loadingPages && !pages.length && <p className="mb-3 text-slate-500">No CMS pages available.</p>}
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
                {pages.filter(p => `${p.title} ${p.slug}`.toLowerCase().includes(search.toLowerCase())).map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-semibold text-[#102f68]">{p.title}</td>
                    <td className="px-4 py-2.5 text-[12px] text-slate-500">{cmsPageUrl(p)}</td>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        disabled={saving || loadingPages}
                        aria-busy={updatingStatusId === p._id}
                        aria-label={`${p.title}: ${p.isPublished ? 'Published. Click to move to draft' : 'Draft. Click to publish'}`}
                        title={p.isPublished ? 'Click to move to draft' : 'Click to publish'}
                        onClick={() => void togglePageStatus(p)}
                        className={`rounded-full px-2 py-0.5 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155eef] disabled:cursor-wait disabled:opacity-60 ${p.isPublished ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                      >
                        {updatingStatusId === p._id ? 'Saving…' : p.isPublished ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => openEdit(p)}
                          title="Edit page with actual website preview" aria-label={`Edit ${p.title} with website preview`}
                          className="rounded p-1.5 text-[#155eef] hover:bg-[#eef4ff]"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        {p.isPublished && <><a href={cmsPageUrl(p)} target="_blank" rel="noreferrer" title="View page" className="rounded p-1.5 text-[#155eef] hover:bg-[#eef4ff]"><ExternalLink className="h-4 w-4" /></a><button type="button" className="rounded px-2 text-[12px] text-[#155eef]" disabled={saving} onClick={async () => { setSaving(true); setError(''); try { await addHeaderLink(p); setMsg('Header link saved.'); } catch (err) { setError((err as Error).message); } finally { setSaving(false); } }}>Add to menu</button></>}
                        {!p.isSystem && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={async () => {
                              if (saving || !confirm('Delete page?')) return;
                              setSaving(true); setError('');
                              try { await apiRequest(`/pages/${p._id}`, { method: 'DELETE' }); await loadPages(); announce(); setMsg('Page deleted. Remove any old header or footer links in navigation settings.'); } catch (err) { setError((err as Error).message); } finally { setSaving(false); }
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

        <div className="card border-[#dce8ff] p-5">
          <h2 className="mb-2 font-bold text-[#102f68]">Built-in Website Pages</h2>
          <p className="mb-4 text-[14px] text-slate-500">These pages use specialized features. Manage their data in the existing admin modules instead of replacing their layouts with CMS content.</p>
          <div className="divide-y">
            {[
              { title: 'Home', url: '/', module: 'homepage' },
              { title: 'Courses & Course Details', url: '/courses', module: 'courses' },
              { title: 'Course Categories', url: '/categories', module: 'categories' },
              { title: 'Faculty', url: '/faculty', module: 'trainers' },
              { title: 'Gallery', url: '/gallery', module: 'gallery' },
              { title: 'Placements', url: '/placements', module: 'placements' },
              { title: 'Testimonials', url: '/testimonials', module: 'testimonials' },
              { title: 'Events', url: '/events', module: 'events' },
              { title: 'Blog & Blog Details', url: '/blog', module: 'blogs' },
              { title: 'Contact', url: '/contact', module: 'settings' },
              { title: 'Admissions', url: '/admission', module: 'admissions' },
              { title: 'Student Registration', url: '/register', module: 'students' },
              { title: 'Student Login & Dashboard', url: '/student/login', module: 'students' },
              { title: 'Certificate Verification', url: '/verify-certificate', module: 'certificates' },
            ].filter(p => `${p.title} ${p.url}`.toLowerCase().includes(search.toLowerCase())).map(p => (
              <div key={p.url} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div><div className="font-semibold text-[#102f68]">{p.title}</div><div className="text-[12px] text-slate-500">{p.url}</div></div>
                <div className="flex items-center gap-2"><a href={p.url} target="_blank" rel="noreferrer" className="btn-outline py-1.5">View</a><a href={`/india/dashboard/${p.module}`} className="btn-outline py-1.5">Manage data</a></div>
              </div>
            ))}
          </div>
        </div>

        {/* Header & Footer Config */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card space-y-4 border-[#dce8ff] p-5">
            <h2 className="font-bold text-[#102f68]">Header Menu & CTA</h2>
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
            <h2 className="font-bold text-[#102f68]">Footer Content</h2>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 sm:p-3">
          <div role="dialog" aria-modal="true" aria-label={editingId ? 'Edit page' : 'Create custom page'} className="flex h-[96vh] max-h-full w-full max-w-[1800px] flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3 sm:px-6">
              <div><h2 className="font-bold text-[#102f68]">{editingId ? 'Edit Page' : 'Create Custom Page'}</h2><p className="text-[14px] text-slate-500">Edit the original website layout with a live, responsive preview.</p></div>
              <div className="flex flex-wrap items-center gap-2"><button type="button" disabled={saving || uploading} className="btn-outline" onClick={()=>{if(visualMode&&!editingId&&pageForm.visualDesign?.elements.length===0&&!pageForm.visualDesign.legacyAppearance)setPageForm(old=>({...old,visualDesign:undefined}));setVisualMode(v=>!v);}}>{visualMode?'Original layout & colors':'Visual designer'}</button><button type="button" onClick={closeModal} disabled={saving || uploading} aria-label="Close"><X className="h-5 w-5" /></button></div>
            </div>
            {formError && <div role="alert" className="mx-4 mt-2 shrink-0 rounded bg-red-50 p-3 text-red-700">{formError}</div>}
            <form onSubmit={handleSavePage} onInvalidCapture={() => setWidePreview(false)} className="flex min-h-0 flex-1 flex-col">
              {visualMode ? (pageForm.visualDesign && !pageForm.visualDesign.legacyAppearance ? (
                <VisualPageBuilder websitePreview={(device, actualSize, onSelect) => <WebsitePreviewFrame page={pageForm} mode={device === 'mobile' ? 'phone' : device} actualSize={actualSize} disabled={saving || uploading} onElement={onSelect}/>} design={pageForm.visualDesign} disabled={saving || uploading} uploading={uploading} imageError={imageError?.message} onChange={visualDesign=>setPageForm(old=>({...old,visualDesign}))} onUpload={(id,file,apply)=>{void upload(`visual-${id}`,file,apply);}} settings={<div className="space-y-3">
                  <label className="block">Page title (navigation / SEO)<input required className="input-field mt-1" value={pageForm.title} onChange={e=>{const title=e.target.value;setPageForm(old=>({...old,title,slug:!editingId&&!slugEdited?slugifyPage(title):old.slug}));}}/></label>
                  <label className="block">URL slug<input required readOnly={!!editingId} className="input-field mt-1" value={pageForm.slug} onChange={e=>{setSlugEdited(true);setField('slug',e.target.value.toLowerCase());}}/></label>
                  <label className="block">Subtitle (legacy fallback)<input className="input-field mt-1" value={pageForm.subtitle} onChange={e=>setField('subtitle',e.target.value)}/></label>
                  <label className="block">SEO title<input className="input-field mt-1" value={pageForm.seoTitle||''} onChange={e=>setField('seoTitle',e.target.value)}/></label>
                  <label className="block">SEO description<textarea rows={2} className="input-field mt-1" value={pageForm.seoDescription||''} onChange={e=>setField('seoDescription',e.target.value)}/></label>
                  <label className="block">Status<select className="input-field mt-1" value={pageForm.isPublished?'published':'draft'} onChange={e=>setField('isPublished',e.target.value==='published')}><option value="draft">Draft</option><option value="published">Published</option></select></label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={addToHeader} disabled={!pageForm.isPublished} onChange={e=>setAddToHeader(e.target.checked)}/> Add published page to header</label>
                  <p className="text-[12px] text-slate-500">The visible page heading is an independent visual element. Existing legacy content is retained.</p>
                  <button type="button" className="btn-outline text-red-700" onClick={()=>{if(confirm('Remove the visual design on the next save and restore the legacy page layout?')){setPageForm(old=>({...old,visualDesign:null}));setVisualMode(false);}}}>Restore legacy layout</button>
                </div>}/>
              ) : (
                <div className="grid min-h-0 flex-1 grid-cols-1 overflow-auto sm:grid-cols-2">
                  <div className="space-y-4 p-5"><h3 className="font-bold text-[#102f68]">Start visual editing</h3><p>Convert this page's existing content into independent editable elements. Its original content is kept. Conversion changes the layout; use Original layout & colors to recolor without conversion.</p><button type="button" disabled={saving||uploading} className="btn-primary" onClick={()=>{try{if(pageForm.visualDesign?.legacyAppearance&&!confirm('Convert to the free-position layout? Current original-layout colors will be replaced.'))return;const design=importLegacy(pageForm);setPageForm(old=>({...old,visualDesign:design}));setFormError('');}catch(err){setFormError((err as Error).message);}}}>Convert existing page to visual design</button><button type="button" className="btn-outline" onClick={()=>{if(pageForm.visualDesign?.legacyAppearance&&!confirm('Replace the original-layout colors with a blank visual canvas?'))return;setPageForm(old=>({...old,visualDesign:emptyDesign()}));setFormError('');}}>Start with blank canvas</button><button type="button" className="btn-outline" onClick={()=>setVisualMode(false)}>Edit original content instead</button></div>
                  <aside className="overflow-auto border-l bg-slate-100 p-3"><WebsitePreviewFrame page={pageForm} mode="desktop" disabled={saving || uploading}/></aside>
                </div>
              )) : (<>
              {pageForm.visualDesign && !pageForm.visualDesign.legacyAppearance && <div className="shrink-0 bg-amber-50 p-2 text-[12px] text-amber-800">A visual design is active. Edits here only change the legacy fallback, not the visual canvas.</div>}
              <div className={`grid min-h-0 flex-1 grid-cols-1 overflow-y-auto sm:grid-rows-[minmax(0,1fr)] sm:overflow-hidden ${widePreview ? 'sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]' : 'sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'}`}>
              <div aria-label="Page form" className="min-h-0 min-w-0 p-3 sm:overflow-y-auto sm:overscroll-contain xl:p-5">
              <ColorPaletteProvider design={pageForm.visualDesign||emptyDesign()}><fieldset disabled={saving || uploading} className="min-w-0 space-y-5">
                {(!pageForm.visualDesign || pageForm.visualDesign.legacyAppearance) && <LegacyColorEditor design={pageForm.visualDesign} disabled={saving||uploading} onChange={visualDesign=>setPageForm(old=>({...old,visualDesign}))}/>}
                <section className="space-y-3 rounded-xl border p-4">
                  <h3 className="font-bold text-[#102f68]">Page details</h3>
                  <div className="grid gap-3 xl:grid-cols-2">
                    <label>Page title *<input required className="input-field mt-1" data-preview-field="title" value={pageForm.title} onChange={e => { const title = e.target.value; setPageForm(old => ({ ...old, title, slug: !editingId && !slugEdited ? slugifyPage(title) : old.slug })); }} /></label>
                    <label>URL slug *<input required readOnly={!!editingId} className="input-field mt-1" value={pageForm.slug} onChange={e => { setSlugEdited(true); setField('slug', e.target.value.toLowerCase()); }} /><span className="mt-1 block text-[12px] text-slate-500">{cmsPageUrl({slug: slugifyPage(pageForm.slug) || 'your-page'})}{editingId ? ' · Existing URL kept stable' : ''}</span></label>
                  </div>
                  <label className="block">Subtitle<input className="input-field mt-1" data-preview-field="subtitle" value={pageForm.subtitle} onChange={e => setField('subtitle', e.target.value)} /></label>
                  {textEditor('title','Page title',32,700,'bannerTitle')}
                  {textEditor('subtitle','Subtitle',14,400,'bannerSubtitle')}
                  <ImageEditor {...imageLayoutProps("hero")} previewField="hero" label="Hero / banner image" value={pageForm.heroImage} alt={pageForm.title || 'Hero preview'} kind="hero" busy={uploadTarget === 'hero'} error={imageError?.target === 'hero' ? imageError.message : undefined} disabled={saving || uploading} onChange={url => { setImageError(null); setField('heroImage', url); }} onUpload={file => void upload('hero', file, url => setField('heroImage', url))} />
                  <label className="block">Main page content<textarea rows={5} className="input-field mt-1" data-preview-field="main" value={pageForm.content} onChange={e => setField('content', e.target.value)} /></label>
                  {textEditor('main','Main page text',14,400,'body')}
                </section>
                <section className="space-y-4 rounded-xl border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-bold text-[#102f68]">Content sections</h3><button type="button" className="btn-outline" onClick={() => setPageForm(old => ({ ...old, sections: [...old.sections, { heading: '', body: '', image: '', items: [] }] }))}><Plus className="h-4 w-4" /> Add section</button></div>
                  {!pageForm.sections.length && <p className="text-slate-500">Add separate text, image or card sections to arrange them independently. Main text and banner can also be moved from the preview.</p>}
                  {pageForm.sections.map((sec, si) => <div key={si} id={`cms-edit-section-${si}`} className="space-y-3 rounded-xl border bg-slate-50 p-4">
                    <div className="flex items-center justify-between"><strong>Section {si + 1}</strong><div className="flex gap-2"><button type="button" title="Move up" disabled={si === 0 && !pageForm.heroImage && !pageForm.content} onClick={() => moveSection(si, -1)}><ArrowUp className="h-4 w-4" /></button><button type="button" title="Move down" disabled={si === pageForm.sections.length - 1} onClick={() => moveSection(si, 1)}><ArrowDown className="h-4 w-4" /></button><button type="button" title="Remove section" className="text-red-600" onClick={() => removeSection(si)}><Trash2 className="h-4 w-4" /></button></div></div>
                    <label className="block">Section heading<input className="input-field mt-1" data-preview-field={`section.${si}.heading`} value={sec.heading} onChange={e => updateSection(si, { heading: e.target.value })} /></label>
                    {textEditor(`section.${si}.heading`,'Section heading',24,700,'heading')}
                    <label className="block">Section body<textarea rows={3} className="input-field mt-1" data-preview-field={`section.${si}.body`} value={sec.body} onChange={e => updateSection(si, { body: e.target.value })} /></label>
                    {textEditor(`section.${si}.body`,'Section body',14,400,'body')}
                    <ImageEditor {...imageLayoutProps(`section.${si}.image`)} previewField={`section.${si}.image`} label="Section image" value={sec.image} alt={sec.heading || 'Section preview'} kind="section" busy={uploadTarget === `section-${si}`} error={imageError?.target === `section-${si}` ? imageError.message : undefined} disabled={saving || uploading} onChange={url => { setImageError(null); updateSection(si, { image: url }); }} onUpload={file => void upload(`section-${si}`, file, url => updateSection(si, { image: url }))} />
                    <div className="flex items-center justify-between"><strong>Cards / image gallery items</strong><button type="button" className="btn-outline" onClick={() => updateSection(si, { items: [...(sec.items || []), { title: '', description: '', tag: '', meta: '', image: '' }] })}><Plus className="h-4 w-4" /> Add card</button></div>
                    <p className="text-[12px] text-slate-500">Add one card per course, service, project or photo. Each card can have its own image, title and description.</p>
                    {(sec.items || []).map((item, ii) => <div key={ii} className="space-y-2 rounded-lg border bg-white p-3">
                      <div className="flex items-center justify-between"><strong>Card {ii + 1}</strong><div className="flex gap-2"><button type="button" title="Move card earlier" aria-label="Move card earlier" disabled={ii === 0} onClick={() => moveCardTo(si, ii, ii - 1)}><ArrowUp className="h-4 w-4" /></button><button type="button" title="Move card later" aria-label="Move card later" disabled={ii === (sec.items || []).length - 1} onClick={() => moveCardTo(si, ii, ii + 1)}><ArrowDown className="h-4 w-4" /></button><button type="button" title="Remove card" className="text-red-600" onClick={() => removeCard(si,ii)}><Trash2 className="h-4 w-4" /></button></div></div>
                      <label className="block">Card title<input data-card-title required className="input-field mt-1" data-preview-field={`section.${si}.card.${ii}.title`} value={item.title} onChange={e => updateItem(si, ii, { title: e.target.value })} /></label>
                      {textEditor(`section.${si}.card.${ii}.title`,'Card title',16,700,'cardTitle')}
                      <label className="block">Description<textarea rows={2} className="input-field mt-1" data-preview-field={`section.${si}.card.${ii}.description`} value={item.description} onChange={e => updateItem(si, ii, { description: e.target.value })} /></label>
                      {textEditor(`section.${si}.card.${ii}.description`,'Card description',14,400,'cardText')}
                      <div className="grid gap-2 xl:grid-cols-2"><label>Tag<input className="input-field mt-1" data-preview-field={`section.${si}.card.${ii}.tag`} value={item.tag || ''} onChange={e => updateItem(si, ii, { tag: e.target.value })} /></label><label>Additional information<input className="input-field mt-1" data-preview-field={`section.${si}.card.${ii}.meta`} value={item.meta || ''} onChange={e => updateItem(si, ii, { meta: e.target.value })} /></label></div>
                      {textEditor(`section.${si}.card.${ii}.tag`,'Tag',12,600,'accent')}
                      {textEditor(`section.${si}.card.${ii}.meta`,'Additional information',12,500,'accent')}
                      <ImageEditor {...imageLayoutProps(`section.${si}.card.${ii}.image`)} previewField={`section.${si}.card.${ii}.image`} label="Card image" value={item.image} alt={item.title || 'Card preview'} kind="card" busy={uploadTarget === `card-${si}-${ii}`} error={imageError?.target === `card-${si}-${ii}` ? imageError.message : undefined} disabled={saving || uploading} onChange={url => { setImageError(null); updateItem(si, ii, { image: url }); }} onUpload={file => void upload(`card-${si}-${ii}`, file, url => updateItem(si, ii, { image: url }))} />
                    </div>)}
                  </div>)}
                </section>
                {(!pageForm.visualDesign||pageForm.visualDesign.legacyAppearance)&&<section className="space-y-3 rounded-xl border p-4"><h3 className="font-bold text-[#102f68]">Call-to-action typography</h3>{textEditor('ctaHeading','CTA heading',20,700,'ctaHeading')}{textEditor('ctaText','CTA description',14,400,'ctaText')}{textEditor('contactButton','Contact button',14,600,'accent')}{textEditor('applyButton','Apply button',14,600,'buttonText')}</section>}
                <section className="space-y-3 rounded-xl border p-4"><h3 className="font-bold text-[#102f68]">Search engine settings</h3><label className="block">SEO title<input className="input-field mt-1" value={pageForm.seoTitle || ''} onChange={e => setField('seoTitle', e.target.value)} /></label><label className="block">SEO description<textarea rows={3} className="input-field mt-1" value={pageForm.seoDescription || ''} onChange={e => setField('seoDescription', e.target.value)} /></label></section>
                <section className="space-y-3 rounded-xl border p-4"><h3 className="font-bold text-[#102f68]">Publishing</h3><label className="block">Status<select className="input-field mt-1" value={pageForm.isPublished ? 'published' : 'draft'} onChange={e => setField('isPublished', e.target.value === 'published')}><option value="draft">Draft</option><option value="published">Published</option></select></label><label className="flex items-center gap-2"><input type="checkbox" disabled={!pageForm.isPublished} checked={addToHeader} onChange={e => setAddToHeader(e.target.checked)} /> Add published page to website header menu</label><p className="text-[12px] text-slate-500">Publishing makes this page available at its URL. Drafts are hidden by the public frontend. Header links can also be managed separately.</p></section>
              </fieldset></ColorPaletteProvider>
              </div>
              <aside aria-label="Live page preview" className="flex min-h-[440px] min-w-0 flex-col border-t bg-slate-100 sm:min-h-0 sm:border-l sm:border-t-0">
                <div className="shrink-0 space-y-2 border-b bg-white p-3 sm:max-h-[45%] sm:overflow-y-auto sm:overscroll-contain">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold text-[#102f68]">Actual website preview</h3>
                    <div className="flex flex-wrap gap-1" role="group" aria-label="Preview width">
                      {(['desktop', 'tablet', 'phone', 'fit'] as const).map(mode => <button key={mode} type="button" aria-pressed={previewMode === mode} onClick={() => setPreviewMode(mode)} className={`rounded-md border px-2 py-1 text-[12px] font-medium ${previewMode === mode ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-600'}`}>{mode === 'fit' ? 'Fit' : mode === 'phone' ? 'Phone' : mode === 'tablet' ? 'Tablet' : 'Desktop'}</button>)}
                    </div>
                    <button type="button" aria-pressed={widePreview} onClick={() => setWidePreview(old => !old)} className="hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[12px] text-[#102f68] sm:inline-flex">{widePreview ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}{widePreview ? 'Equal panels' : 'Wider preview'}</button>
                  </div>
                  <p className="break-all text-[12px] text-slate-500">{cmsPageUrl({ slug: slugifyPage(pageForm.slug) || 'your-page' })} · Unsaved changes</p>
                  <div role="group" aria-label="Preview editing mode" className="flex flex-wrap gap-2"><button type="button" aria-pressed={!arrangePreview} className={`rounded border px-3 py-1 text-[12px] ${!arrangePreview?'border-blue-600 bg-blue-50 text-blue-700':'border-slate-200'}`} onClick={()=>setArrangePreview(false)}>Website design</button><button type="button" aria-pressed={arrangePreview} className={`rounded border px-3 py-1 text-[12px] ${arrangePreview?'border-blue-600 bg-blue-50 text-blue-700':'border-slate-200'}`} onClick={()=>setArrangePreview(true)}>Arrange content</button></div>
                  <p className="text-[12px] text-slate-600">{arrangePreview ? 'Drag blocks and cards or use the arrow controls. Switch back to Website design to see the exact visitor layout.' : 'Shows the public header, footer and website styling. Click text or cards to edit their fields. Changes appear immediately without publishing.'}</p>
                  <div className="flex flex-wrap gap-2" aria-label="Add movable content"><button type="button" disabled={saving || uploading} className="btn-outline" onClick={() => addContentBlock('text')}><Plus className="h-4 w-4" /> Text</button><button type="button" disabled={saving || uploading} className="btn-outline" onClick={() => addContentBlock('image')}><Plus className="h-4 w-4" /> Image</button><button type="button" disabled={saving || uploading} className="btn-outline" onClick={() => addContentBlock('cards')}><Plus className="h-4 w-4" /> Cards</button></div>
                  {arrangePreview && getCmsBlocks(pageForm).length < 2 && <p className="text-[12px] text-blue-700">Add another block to change the order. A single block has no other position.</p>}
                  {previewMode !== 'fit' && <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500"><span>{previewMode === 'desktop' ? 'Desktop · 3 columns' : previewMode === 'tablet' ? 'Tablet · 2 columns' : 'Phone · 1 column'} · {actualPreviewSize ? 'Actual size; scroll if needed' : 'Scaled to fit the panel'}</span><button type="button" className="rounded border px-2 py-1 text-blue-700" aria-pressed={actualPreviewSize} onClick={() => setActualPreviewSize(old => !old)}>{actualPreviewSize ? 'Fit to panel' : 'Actual size'}</button></div>}
                </div>
                <div className="min-h-0 flex-1 overflow-auto p-3 sm:overscroll-contain">
                  <WebsitePreviewFrame page={pageForm} mode={previewMode} actualSize={actualPreviewSize} disabled={saving || uploading} onField={focusPreviewField} editor={arrangePreview ? { disabled: saving || uploading, moveBlock: moveBlockTo, splitSection, moveCard: moveCardTo } : undefined} />
                </div>
              </aside>
              </div>
              </>)}
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t bg-white px-4 py-3 sm:px-6"><button type="button" disabled={saving || uploading} onClick={closeModal} className="btn-outline">Cancel</button><button type="submit" disabled={saving || uploading} className="btn-primary"><Save className="h-4 w-4" />{uploading ? 'Uploading…' : saving ? 'Saving…' : pageForm.isPublished ? 'Save & Publish' : 'Save Draft'}</button></div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
