'use client';

import { useEffect, useRef, useState } from 'react';
import type { LegacyImageStyle } from '@/types/visualDesign';

const defaults: LegacyImageStyle = { width: 100, unit: '%', height: 'default', align: 'center', fit: 'default', position: 'center' };

// Keep the text being typed separate from the last valid CMS value.
// Intermediate values (including an empty field) must not be clamped.
function ImageNumberInput({ value, min, max, onChange, className = 'input-field' }: {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  className?: string;
}) {
  const [draft, setDraft] = useState(String(value));
  const focused = useRef(false);

  useEffect(() => {
    if (!focused.current) setDraft(String(value));
  }, [value, min, max]);

  return (
    <input
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      step={1}
      className={className}
      value={draft}
      onFocus={() => { focused.current = true; }}
      onChange={e => {
        setDraft(e.currentTarget.value);
        const next = e.currentTarget.valueAsNumber;
        // Update the preview immediately only for complete, valid values.
        if (Number.isFinite(next) && Number.isInteger(next) && next >= min && next <= max && next !== value) {
          onChange(next);
        }
      }}
      onBlur={e => {
        focused.current = false;
        const raw = e.currentTarget.valueAsNumber;
        const next = Number.isFinite(raw)
          ? Math.max(min, Math.min(max, Math.round(raw)))
          : value;
        setDraft(String(next));
        if (next !== value) onChange(next);
      }}
      onKeyDown={e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
    />
  );
}

export default function ImageLayoutEditor({ value, onChange, disabled, onGalleryUpload }: { value?: LegacyImageStyle; onChange: (next: LegacyImageStyle | null) => void; disabled: boolean; onGalleryUpload?: (file: File, apply: (url:string)=>void)=>void }) {
  const style = value || defaults;
  const patch = (next: Partial<LegacyImageStyle>) => onChange({ ...style, ...next });
  return (
    <fieldset disabled={disabled} className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="text-[#102f68]">Image size &amp; position</strong>
        {value && <button type="button" className="text-[12px] font-semibold text-[#155eef]" onClick={() => onChange(null)}>Reset image layout</button>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">Width
          <ImageNumberInput className="input-field mt-1" min={style.unit === '%' ? 5 : 24} max={style.unit === '%' ? 100 : 1600} value={style.width} onChange={width => patch({ width })}/>
        </label>
        <label className="block">Width unit
          <select aria-label="Width unit" className="input-field mt-1" value={style.unit} onChange={e => patch({ unit: e.target.value as LegacyImageStyle['unit'], width: e.target.value === '%' ? 100 : 640 })}>
            <option value="%">Percent (%)</option><option value="px">Pixels (px)</option>
          </select>
        </label>
        <label className="block">Height mode
          <select aria-label="Height mode" className="input-field mt-1" value={typeof style.height === 'number' ? 'fixed' : style.height} onChange={e => patch({ height: e.target.value === 'fixed' ? 320 : e.target.value as 'default' | 'auto' })}>
            <option value="default">Website default</option><option value="auto">Original proportions</option><option value="fixed">Custom height</option>
          </select>
        </label>
        {typeof style.height === 'number' && <label className="block">Height (px)
          <ImageNumberInput className="input-field mt-1" min={40} max={1600} value={style.height} onChange={height => patch({ height })}/>
        </label>}
        <label className="block">Image alignment
          <select aria-label="Image alignment" className="input-field mt-1" value={style.align} onChange={e => patch({ align: e.target.value as LegacyImageStyle['align'] })}>
            <option value="left">Left</option><option value="center">Center</option><option value="right">Right</option>
          </select>
        </label>
        <label className="block">Image fit
          <select aria-label="Image fit" className="input-field mt-1" value={style.fit} onChange={e => patch({ fit: e.target.value as LegacyImageStyle['fit'] })}>
            <option value="default">Website default</option><option value="cover">Cover (crop)</option><option value="contain">Contain (full image)</option><option value="fill">Stretch</option>
          </select>
        </label>
        <label className="block">Crop focus
          <select aria-label="Crop focus" className="input-field mt-1" value={style.position} onChange={e => patch({ position: e.target.value as LegacyImageStyle['position'] })}>
            {['center','top','bottom','left','right','top left','top right','bottom left','bottom right'].map(p => <option key={p} value={p}>{p[0].toUpperCase()+p.slice(1)}</option>)}
          </select>
        </label>
      </div>
      <div className="space-y-3 border-t pt-3">
        <strong className="text-[#102f68]">Image appearance</strong>
        <div className="flex flex-wrap gap-2">
          {([{label:'Website default',radius:undefined},{label:'Square',radius:0},{label:'Soft corners',radius:8},{label:'Rounded',radius:20},{label:'Extra rounded',radius:40},{label:'Pill / oval',radius:999}]).map(p => <button key={p.label} type="button" aria-pressed={style.radius===p.radius} className={`rounded-md border px-3 py-2 text-sm ${style.radius===p.radius?'border-blue-600 bg-blue-50':'border-slate-300'}`} onClick={()=>patch({radius:p.radius})}><span aria-hidden="true" className="mx-auto mb-1 block h-7 w-10 border border-blue-500 bg-blue-100" style={{borderRadius:p.radius??12}}/>{p.label}</button>)}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label>Custom corner radius (px)<ImageNumberInput min={0} max={999} value={style.radius??12} onChange={radius=>patch({radius})}/></label>
          <label>Border thickness (px)<ImageNumberInput min={0} max={12} value={style.borderWidth??0} onChange={borderWidth=>patch({borderWidth})}/></label>
          <label>Border color<input className="input-field" type="color" value={/^#[0-9a-f]{6}$/i.test(style.borderColor||'')?style.borderColor:'#67e8f9'} onChange={e=>patch({borderColor:e.target.value,borderWidth:style.borderWidth||1})}/></label>
          <label>Border style<select className="input-field" value={style.borderStyle||'solid'} onChange={e=>patch({borderStyle:e.target.value as LegacyImageStyle['borderStyle'],borderWidth:style.borderWidth||1})}>{['solid','dashed','dotted','double'].map(v=><option key={v}>{v}</option>)}</select></label>
          <label>Shadow / glow<select className="input-field" value={style.shadow||''} onChange={e=>patch({shadow:(e.target.value||undefined) as LegacyImageStyle['shadow']})}><option value="">Website default</option><option value="none">None</option><option value="soft">Soft shadow</option><option value="glow">Cyan glow</option></select></label>
          <label>Gallery spacing (px)<ImageNumberInput min={0} max={64} value={style.gap??16} onChange={gap=>patch({gap})}/></label>
        </div>
        <p className="text-xs text-slate-500">Appearance applies to all images in this group. Use a square width and height for a circular image.</p>
      </div>
      <div className="space-y-2 border-t pt-3"><strong>Multiple images</strong><label className="block">Arrangement<select className="input-field" value={style.direction||'horizontal'} onChange={e=>patch({direction:e.target.value as 'horizontal'|'vertical'})}><option value="horizontal">Horizontal (side by side)</option><option value="vertical">Vertical (stacked)</option></select></label>{(style.gallery||[]).map((url,i)=><div key={i} className="flex gap-2"><input aria-label={`Image ${i+2} URL`} className="input-field" value={url} onChange={e=>patch({gallery:(style.gallery||[]).map((u,j)=>j===i?e.target.value:u)})}/><button type="button" onClick={()=>patch({gallery:(style.gallery||[]).filter((_,j)=>j!==i)})}>Remove</button></div>)}{(style.gallery||[]).length<12&&<><button type="button" className="btn-outline" onClick={()=>{const url=window.prompt('Enter image URL');if(url?.trim())patch({gallery:[...(style.gallery||[]),url.trim()]});}}>+ Add image URL</button>{onGalleryUpload&&<label className="block">Upload another image<input type="file" accept="image/*" onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)onGalleryUpload(f,url=>patch({gallery:[...(style.gallery||[]),url]}));}}/></label>}</>}</div><p className="text-[12px] text-slate-500">Width fits smaller screens automatically. Use Arrange content to move the image above or below other blocks.</p>
    </fieldset>
  );
}
