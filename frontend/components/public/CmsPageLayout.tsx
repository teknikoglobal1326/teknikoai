'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CheckCircle2, GripVertical, Scissors, X } from 'lucide-react';
import type { PageContent } from '@/types';
import type { LegacyAppearance, VisualDesign } from '@/types/visualDesign';
import { CmsImage } from '@/components/CmsImage';
import styles from './CmsPageLayout.module.css';
import {legacyText,remapTypography,moveSectionKey} from '@/components/page-builder/textTypography';

// Global glass styles use !important for defaults. Explicit CMS choices must
// take precedence in both the public page and its authoring preview.
function cmsStyle(style: React.CSSProperties): React.CSSProperties {
  return {
    ...style,
    ...(style.color ? {'--cms-custom-color': style.color} : {}),
    ...(style.backgroundColor ? {'--cms-custom-background': style.backgroundColor} : {}),
    ...(style.borderColor ? {'--cms-custom-border': style.borderColor} : {}),
  } as React.CSSProperties;
}

export type CmsPageDraft = Omit<PageContent, '_id'>;
type Section = PageContent['sections'][number];
type Card = NonNullable<Section['items']>[number];
type DragSource = { kind: 'block'; index: number } | { kind: 'card'; section: number; index: number };
export type CmsLayoutEditor = {
  disabled: boolean;
  moveBlock: (from: number, to: number) => void;
  splitSection: (index: number) => void;
  moveCard: (section: number, from: number, to: number) => void;
};

// Move to the target index. The resulting array is exactly what the existing
// CMS API saves; no coordinates or unsupported schema properties are added.
export function reorderCmsItems<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= next.length || to >= next.length || from === to) return next;
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

// A grid drop swaps the two slots, rather than shifting every card between
// them. Both positions are persisted in the existing ordered items array.
export function swapCmsItems<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= next.length || to >= next.length || from === to) return next;
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

export type GridDirection = 'left' | 'right' | 'up' | 'down';
export function gridNeighbor(index: number, count: number, columns: number, direction: GridDirection): number | null {
  if (!Number.isInteger(index) || !Number.isInteger(count) || !Number.isInteger(columns) || index < 0 || index >= count || columns < 1) return null;
  const column = index % columns;
  if (direction === 'left' && column === 0) return null;
  if (direction === 'right' && column === columns - 1) return null;
  const target = index + (direction === 'left' ? -1 : direction === 'right' ? 1 : direction === 'up' ? -columns : columns);
  return target >= 0 && target < count ? target : null;
}

export type CmsBlock = { kind: 'hero'; image: string } | { kind: 'content'; body: string } | { kind: 'section'; index: number; section: Section };

// The original API stores a fixed hero and main text, followed by an ordered
// sections array. Expose them all in the editor without introducing new fields.
export function getCmsBlocks(page: CmsPageDraft): CmsBlock[] {
  const blocks: CmsBlock[] = [];
  if (page.heroImage) blocks.push({ kind: 'hero', image: page.heroImage });
  if (page.content) blocks.push({ kind: 'content', body: page.content });
  (page.sections || []).forEach((section, index) => blocks.push({ kind: 'section', index, section }));
  return blocks;
}

export function moveCmsBlock(page: CmsPageDraft, from: number, to: number): CmsPageDraft {
  const blocks = getCmsBlocks(page);
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= blocks.length || to >= blocks.length || from === to) return page;
  const ordered = reorderCmsItems(blocks, from, to);
  // Retain legacy fields when they still occupy their original leading slots.
  // Otherwise convert only the displaced fields into normal CMS sections.
  let heroImage = '';
  let content = '';
  const sections: Section[] = [];
  const sectionMap = new Map<number,number>();
  let mainIndex:number|null = null;
  let heroIndex:number|null = null;
  for (const block of ordered) {
    if (block.kind === 'hero' && !sections.length && !content) heroImage = block.image;
    else if (block.kind === 'content' && !sections.length) content = block.body;
    else if (block.kind === 'section') {sectionMap.set(block.index,sections.length);sections.push(block.section);}
    else if (block.kind === 'hero') {heroIndex=sections.length;sections.push({ heading: '', body: '', image: block.image, items: [] });}
    else {mainIndex=sections.length;sections.push({ heading: '', body: block.body, image: '', items: [] });}
  }
  return remapTypography({...page,heroImage,content,sections},key=>key==='hero'&&heroIndex!==null?`section.${heroIndex}.image`:key==='main'&&mainIndex!==null?`section.${mainIndex}.body`:moveSectionKey(key,(index,rest)=>sectionMap.has(index)?`section.${sectionMap.get(index)}.${rest}`:null));
}

export function splitCmsSection(page: CmsPageDraft, index: number): CmsPageDraft {
  const section = page.sections[index];
  if (!section) return page;
  const parts: Section[] = [];
  const blank = () => ({ heading: '', body: '', image: '', items: [] });
  if (section.heading) parts.push({ ...blank(), heading: section.heading });
  if (section.body) parts.push({ ...blank(), body: section.body });
  if (section.image) parts.push({ ...blank(), image: section.image });
  if (section.items?.length) parts.push({ ...blank(), items: section.items });
  if (parts.length < 2) return page;
  // Preserve the original section identity for its first piece only.
  parts[0] = { ...section, ...parts[0] };
  return remapTypography({ ...page, sections: [...page.sections.slice(0, index), ...parts, ...page.sections.slice(index + 1)] },key=>moveSectionKey(key,(i,rest)=>{
    if(i!==index)return `section.${i>index?i+parts.length-1:i}.${rest}`;
    const offset=parts.findIndex(part=>rest==='heading'?!!part.heading:rest==='body'?!!part.body:rest==='image'?!!part.image:!!part.items?.length);
    return offset<0?null:`section.${index+offset}.${rest}`;
  }));
}

export function CmsPageHeading({ title, subtitle, appearance, design }: { title: string; subtitle?: string; appearance?: LegacyAppearance; design?:VisualDesign|null }) {
  return (
    <section data-cms-page className="py-12 text-white" style={{ background: `linear-gradient(120deg, ${appearance?.bannerStart||'var(--color-primary, #102f68)'} 0%, ${appearance?.bannerEnd||'var(--color-accent, #155eef)'} 100%)` }}>
      <div className={`mx-auto max-w-7xl ${styles.gutters}`}>
        <h1 data-cms-field="title" className="break-words font-bold leading-tight" style={cmsStyle(legacyText(design,'title',appearance?.bannerTitle))}>{title}</h1>
        {subtitle && <p data-cms-field="subtitle" className="mt-2 max-w-3xl break-words text-[14px] text-blue-100" style={cmsStyle(legacyText(design,'subtitle',appearance?.bannerSubtitle))}>{subtitle}</p>}
      </div>
    </section>
  );
}

function CmsCard({ item, appearance, design, field }: { item: Card; appearance?:LegacyAppearance; design?:VisualDesign|null; field:string }) {
  return (
    <div data-cms-field={`${field}.title`} className="card flex flex-1 min-w-0 flex-col overflow-hidden hover:border-[#155eef]/40" style={cmsStyle({backgroundColor:appearance?.cardBackground,borderColor:appearance?.cardBorder})}>
      {item.image && <div data-cms-field={`${field}.image`}><CmsImage url={item.image} alt={item.title || 'Card image'} kind="card" layout={design?.legacyImages?.[`${field}.image`]} /></div>}
      <div className="flex flex-1 flex-col p-5">
        {item.tag && <span data-cms-field={`${field}.tag`} className="inline-block self-start break-words rounded bg-[#eef4ff] px-2.5 py-0.5 text-[12px] font-semibold text-[#155eef]" style={cmsStyle({backgroundColor:appearance?.tagBackground,...legacyText(design,`${field}.tag`,appearance?.accent)})}>{item.tag}</span>}
        <h3 data-cms-field={`${field}.title`} className="card-heading mt-2 flex items-start gap-2 break-words font-bold text-[#102f68]" style={cmsStyle(legacyText(design,`${field}.title`,appearance?.cardTitle))}>
          {!item.image && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#155eef]" style={cmsStyle({color:appearance?.accent})} />}
          <span className="min-w-0 flex-1">{item.title}</span>
        </h3>
        <p data-cms-field={`${field}.description`} className="mt-2 flex-1 whitespace-pre-line break-words text-[14px] text-slate-600" style={cmsStyle(legacyText(design,`${field}.description`,appearance?.cardText))}>{item.description}</p>
        {item.meta && <p data-cms-field={`${field}.meta`} className="mt-3 break-words text-[12px] font-medium text-[#155eef]" style={cmsStyle(legacyText(design,`${field}.meta`,appearance?.accent))}>{item.meta}</p>}
      </div>
    </div>
  );
}

// Both the editor and the public route use this same component. Only editing
// controls differ; preview is driven by unsaved form state, not a network call.
export function CmsPageBody({ page, editor, gridColumns = 1, ctaHref = '/admission', ctaLabel = 'Apply for Admission' }: {
  page: CmsPageDraft; editor?: CmsLayoutEditor; gridColumns?: number; ctaHref?: string; ctaLabel?: string;
}) {
  const design=page.visualDesign;
  const appearance=design?.legacyAppearance;
  const [drag, setDrag] = useState<DragSource | null>(null);
  const dragRef = useRef<DragSource | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [selectedCard, setSelectedCard] = useState<{ section: number; index: number } | null>(null);
  // Selection is a touch/keyboard alternative to HTML drag-and-drop. Reset
  // when form content changes so an outdated array index cannot move a card.
  useEffect(() => { setSelectedCard(null); }, [page]);
  useEffect(() => { if (editor?.disabled) setSelectedCard(null); }, [editor?.disabled]);
  const reset = () => { dragRef.current = null; setDrag(null); setHover(null); };
  const enabled = !!editor && !editor.disabled;
  const matches = (target: DragSource) => { const active = dragRef.current; return !!(enabled && active && active.kind === target.kind && (active.kind !== 'card' || (target.kind === 'card' && active.section === target.section))); };
  const same = (target: DragSource) => matches(target) && dragRef.current?.index === target.index;
  const keyFor = (source: DragSource) => source.kind === 'block' ? `block-${source.index}` : `card-${source.section}-${source.index}`;
  const move = (source: DragSource, to: number) => {
    if (!enabled || source.index === to) return;
    if (source.kind === 'block') editor!.moveBlock(source.index, to);
    else editor!.moveCard(source.section, source.index, to);
    setSelectedCard(null);
    setAnnouncement(source.kind === 'card' ? `Card moved to row ${Math.floor(to / gridColumns) + 1}, column ${to % gridColumns + 1}.` : `Block moved to position ${to + 1}.`);
  };
  const controls = (source: DragSource, count: number, blockLabel?: string, splitIndex?: number) => {
    if (!editor) return null;
    const label = blockLabel || `${source.kind === 'block' ? 'Block' : 'Card'} ${source.index + 1}`;
    if (source.kind === 'card') {
      const isSelected = selectedCard?.section === source.section && selectedCard.index === source.index;
      const canPlace = enabled && selectedCard?.section === source.section && !isSelected;
      return <div className={styles.cardToolbar}>
        <button type="button" draggable={enabled} disabled={!enabled} aria-pressed={isSelected} aria-label={`Select or drag ${label}`} title="Drag to another grid cell, or click to select and place" className={styles.cardHandle} onClick={() => {
          if (canPlace && selectedCard) move({ kind: 'card', ...selectedCard }, source.index);
          else setSelectedCard(isSelected ? null : { section: source.section, index: source.index });
        }} onDragStart={e => {
          if (!enabled) { e.preventDefault(); return; }
          e.stopPropagation(); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', keyFor(source)); dragRef.current = source; setDrag(source); setHover(null); setSelectedCard(null);
        }} onDragEnd={reset}><GripVertical className="h-4 w-4 shrink-0" /><span>R{Math.floor(source.index / gridColumns) + 1} · C{source.index % gridColumns + 1}</span></button>
        <div className={styles.directionButtons}>
          {([['left', ArrowLeft], ['up', ArrowUp], ['down', ArrowDown], ['right', ArrowRight]] as const).map(([direction, Icon]) => {
            const target = gridNeighbor(source.index, count, gridColumns, direction);
            return <button key={direction} type="button" title={`Move card ${direction}`} aria-label={`Move ${label} ${direction}`} disabled={!enabled || target === null} onClick={() => { if (target !== null) move(source, target); }}><Icon className="h-4 w-4" /></button>;
          })}
        </div>
        {isSelected && <span className={styles.cardSelection}>Selected — choose another cell</span>}
        {canPlace && <button type="button" className={styles.placeButton} onClick={() => { if (selectedCard) move({ kind: 'card', ...selectedCard }, source.index); }}>Place here</button>}
      </div>;
    }
    return <div className="flex flex-wrap items-center justify-between gap-1 rounded-t-lg border-b border-blue-100 bg-blue-50 px-2 py-1 text-[12px] text-[#102f68]">
      <button type="button" draggable={enabled} disabled={!enabled} aria-label={`Drag ${label} to reorder`} title={`Drag ${label} to another ${source.kind}`} className="flex min-w-0 cursor-grab items-center gap-1 font-semibold active:cursor-grabbing disabled:cursor-not-allowed" onDragStart={e => {
        if (!enabled) { e.preventDefault(); return; }
        e.stopPropagation(); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', keyFor(source)); dragRef.current = source; setDrag(source); setHover(null);
      }} onDragEnd={reset}><GripVertical className="h-4 w-4 shrink-0" />{label}</button>
      <div className="flex gap-1">
        {splitIndex !== undefined && <button type="button" disabled={!enabled} className="rounded p-1 hover:bg-blue-100" title="Separate heading, text, image and cards into movable blocks" aria-label="Split section into blocks" onClick={() => editor.splitSection(splitIndex)}><Scissors className="h-4 w-4" /></button>}
        <button type="button" disabled={!enabled || source.index === 0} aria-label={`Move ${label} earlier`} title="Move earlier" className="rounded p-1 hover:bg-blue-100 disabled:opacity-30" onClick={() => move(source, source.index - 1)}><ArrowUp className="h-4 w-4" /></button>
        <button type="button" disabled={!enabled || source.index === count - 1} aria-label={`Move ${label} later`} title="Move later" className="rounded p-1 hover:bg-blue-100 disabled:opacity-30" onClick={() => move(source, source.index + 1)}><ArrowDown className="h-4 w-4" /></button>
      </div>
    </div>;
  };
  const dropProps = (target: DragSource): React.HTMLAttributes<HTMLDivElement> => !editor ? {} : ({
    onDragOver: e => { if (!matches(target) || same(target)) return; e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'move'; setHover(keyFor(target)); },
    onDragLeave: e => { if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return; setHover(old => old === keyFor(target) ? null : old); },
    onDrop: e => { if (!matches(target)) return; e.preventDefault(); e.stopPropagation(); if (dragRef.current) move(dragRef.current, target.index); reset(); },
  });
  const border = (source: DragSource) => !editor ? '' : `rounded-xl border ${((hover === keyFor(source) && matches(source) && !same(source)) || (source.kind === 'card' && selectedCard?.section === source.section && selectedCard.index === source.index)) ? 'border-blue-600 ring-2 ring-blue-400' : 'border-blue-200'} ${drag && same(source) ? 'opacity-60' : ''}`;
  return (
    <div className={`mx-auto max-w-7xl py-12 ${styles.gutters}`}>
      {editor && <p role="status" className="sr-only">{announcement}</p>}
      <div className="space-y-10">
        {editor && !getCmsBlocks(page).length && <div className="rounded-lg border border-dashed border-blue-200 p-5 text-center text-[14px] text-slate-500">Add text, an image or a section to start arranging your page.</div>}
        {getCmsBlocks(page).map((block, blockIndex, all) => {
          const source: DragSource = { kind: 'block', index: blockIndex };
          if (block.kind !== 'section') return <div key={block.kind} className={border(source)} {...dropProps(source)}>
            {controls(source, all.length, block.kind === 'hero' ? 'Banner image' : 'Main text')}
            <div className={editor ? 'p-3' : ''}>
              {block.kind === 'hero' ? <div data-cms-field="hero"><CmsImage url={block.image} alt={page.title || 'Hero image'} kind="hero" layout={design?.legacyImages?.hero} /></div> : <div className="card p-6 sm:p-8" style={cmsStyle({backgroundColor:appearance?.mainBackground})}><div data-cms-field="main" className="whitespace-pre-line break-words text-[14px] leading-relaxed text-slate-700" style={cmsStyle(legacyText(design,'main',appearance?.body))}>{block.body}</div></div>}
            </div>
          </div>;
          const { section: sec, index: idx } = block;
          const partCount = Number(!!sec.heading) + Number(!!sec.body) + Number(!!sec.image) + Number(!!sec.items?.length);
          const label = sec.heading || (sec.image && !sec.body && !sec.items?.length ? 'Image' : sec.body && !sec.items?.length ? 'Text' : sec.items?.length ? 'Cards' : 'Section');
          return <div key={`section-${idx}`} className={border(source)} {...dropProps(source)}>
            {controls(source, all.length, `${blockIndex + 1}. ${label}`, partCount > 1 ? idx : undefined)}
            <div className={`space-y-4 ${editor ? 'p-3' : ''}`} style={cmsStyle({backgroundColor:appearance?.sectionBackground})}>
              {sec.heading && <h2 data-cms-field={`section.${idx}.heading`} className="break-words font-bold text-[#102f68]" style={cmsStyle(legacyText(design,`section.${idx}.heading`,appearance?.heading))}>{sec.heading}</h2>}
              {sec.body && <p data-cms-field={`section.${idx}.body`} className="whitespace-pre-line break-words text-[14px] text-slate-600" style={cmsStyle(legacyText(design,`section.${idx}.body`,appearance?.body))}>{sec.body}</p>}
              {sec.image && <div data-cms-field={`section.${idx}.image`}><CmsImage url={sec.image} alt={sec.heading || page.title || 'Section image'} kind="section" layout={design?.legacyImages?.[`section.${idx}.image`]} /></div>}
              {!!sec.items?.length && <>
                {editor && <div className={styles.gridInfo}>
                  <span>{gridColumns} {gridColumns === 1 ? 'column' : 'columns'} · {Math.ceil(sec.items.length / gridColumns)} {sec.items.length <= gridColumns ? 'row' : 'rows'} · Drag cards to swap cells</span>
                  {selectedCard?.section === idx && <button type="button" className="inline-flex items-center gap-1 rounded px-2 py-1 text-blue-700 hover:bg-blue-100" onClick={() => setSelectedCard(null)}><X className="h-3.5 w-3.5" /> Clear selection</button>}
                </div>}
                <div className={`${styles.cardGrid} ${editor ? styles.editableGrid : ''}`}>
                {sec.items.map((item, itemIdx) => {
                  const cardSource: DragSource = { kind: 'card', section: idx, index: itemIdx };
                  return <div key={itemIdx} className={`flex h-full min-w-0 flex-col ${border(cardSource)}`} {...dropProps(cardSource)}>
                    {controls(cardSource, sec.items!.length, item.title || `Card ${itemIdx + 1}`)}
                    <CmsCard item={item} appearance={appearance} design={design} field={`section.${idx}.card.${itemIdx}`} />
                  </div>;
                })}
                </div>
              </>}
              {editor && !sec.heading && !sec.body && !sec.image && !sec.items?.length && <p className="rounded border border-dashed p-3 text-[14px] text-slate-500">Empty section — add content in the form.</p>}
            </div>
          </div>;
        })}
        <div className={`card flex flex-col items-start justify-between gap-4 border-[#155eef]/20 bg-[#eef4ff]/60 p-6 ${styles.cta}`} style={cmsStyle({backgroundColor:appearance?.ctaBackground})}>
          <div><h3 className="font-bold text-[#102f68]" style={cmsStyle(legacyText(design,'ctaHeading',appearance?.ctaHeading))}>Have questions or ready to enroll?</h3><p className="text-[14px] text-slate-600" style={cmsStyle(legacyText(design,'ctaText',appearance?.ctaText))}>Connect with our team or submit your online admission form.</p></div>
          <div className="flex flex-wrap gap-3">
            {editor ? <><span className="btn-outline" style={cmsStyle({borderColor:appearance?.accent,...legacyText(design,'contactButton',appearance?.accent)})}>Contact Us</span><span className="btn-primary" style={cmsStyle({backgroundColor:appearance?.buttonBackground,...legacyText(design,'applyButton',appearance?.buttonText)})}>{ctaLabel} <ArrowRight className="h-4 w-4" /></span></> : <><Link href="/contact" className="btn-outline" style={cmsStyle({borderColor:appearance?.accent,...legacyText(design,'contactButton',appearance?.accent)})}>Contact Us</Link><Link href={ctaHref} className="btn-primary" style={cmsStyle({backgroundColor:appearance?.buttonBackground,...legacyText(design,'applyButton',appearance?.buttonText)})}>{ctaLabel} <ArrowRight className="h-4 w-4" /></Link></>}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CmsPageLayout({ page, editor, ctaHref, ctaLabel }: { page: CmsPageDraft; editor?: CmsLayoutEditor; ctaHref?: string; ctaLabel?: string }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [gridColumns, setGridColumns] = useState(1);
  const editing = Boolean(editor);
  useEffect(() => {
    if (!editing || !viewport.current) return;
    const node = viewport.current;
    const measure = () => {
      // clientWidth is the unscaled canvas width: CSS transforms in the
      // admin preview do not change the responsive grid's layout width.
      const width = node.clientWidth;
      setGridColumns(width >= 1024 ? 3 : width >= 640 ? 2 : 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [editing]);
  return <div ref={viewport} className={`${styles.viewport} min-w-0 bg-white`} style={cmsStyle({backgroundColor:page.visualDesign?.legacyAppearance?.pageBackground})}><CmsPageHeading title={page.title || 'Untitled page'} subtitle={page.subtitle} appearance={page.visualDesign?.legacyAppearance} design={page.visualDesign} /><CmsPageBody page={page} editor={editor} gridColumns={gridColumns} ctaHref={ctaHref} ctaLabel={ctaLabel} /></div>;
}
