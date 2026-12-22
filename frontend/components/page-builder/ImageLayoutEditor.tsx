'use client';

import type { LegacyImageStyle } from '@/types/visualDesign';

const defaults: LegacyImageStyle = { width: 100, unit: '%', height: 'default', align: 'center', fit: 'default', position: 'center' };

export default function ImageLayoutEditor({ value, onChange, disabled, onGalleryUpload }: { value?: LegacyImageStyle; onChange: (next: LegacyImageStyle | null) => void; disabled: boolean; onGalleryUpload?: (file: File, apply: (url:string)=>void)=>void }) {
  const style = value || defaults;
  const patch = (next: Partial<LegacyImageStyle>) => onChange({ ...style, ...next });
  const number = (raw: string, min: number, max: number) => Math.max(min, Math.min(max, Number(raw) || min));
  return (
    <fieldset disabled={disabled} className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="text-[#102f68]">Image size &amp; position</strong>
        {value && <button type="button" className="text-[12px] font-semibold text-[#155eef]" onClick={() => onChange(null)}>Reset image layout</button>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">Width
          <input className="input-field mt-1" type="number" min={style.unit === '%' ? 5 : 24} max={style.unit === '%' ? 100 : 1600} value={style.width} onChange={e => patch({ width: number(e.target.value, style.unit === '%' ? 5 : 24, style.unit === '%' ? 100 : 1600) })}/>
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
          <input className="input-field mt-1" type="number" min={40} max={1600} value={style.height} onChange={e => patch({ height: number(e.target.value, 40, 1600) })}/>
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
      <div className="space-y-2 border-t pt-3"><strong>Multiple images</strong><label className="block">Arrangement<select className="input-field" value={style.direction||'horizontal'} onChange={e=>patch({direction:e.target.value as 'horizontal'|'vertical'})}><option value="horizontal">Horizontal (side by side)</option><option value="vertical">Vertical (stacked)</option></select></label>{(style.gallery||[]).map((url,i)=><div key={i} className="flex gap-2"><input aria-label={`Image ${i+2} URL`} className="input-field" value={url} onChange={e=>patch({gallery:(style.gallery||[]).map((u,j)=>j===i?e.target.value:u)})}/><button type="button" onClick={()=>patch({gallery:(style.gallery||[]).filter((_,j)=>j!==i)})}>Remove</button></div>)}{(style.gallery||[]).length<12&&<><button type="button" className="btn-outline" onClick={()=>{const url=window.prompt('Enter image URL');if(url?.trim())patch({gallery:[...(style.gallery||[]),url.trim()]});}}>+ Add image URL</button>{onGalleryUpload&&<label className="block">Upload another image<input type="file" accept="image/*" onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)onGalleryUpload(f,url=>patch({gallery:[...(style.gallery||[]),url]}));}}/></label>}</>}</div><p className="text-[12px] text-slate-500">Width fits smaller screens automatically. Use Arrange content to move the image above or below other blocks.</p>
    </fieldset>
  );
}
