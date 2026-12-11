'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { VisualDesign } from '@/types/visualDesign';
import { BRAND_DEFAULTS, brandSwatches, COLOR_GROUPS, documentColors, gradients, normalizeHex, preferredText, shades, uniqueColors, WEBSITE_BLUES, type BrandColors, type GradientPreset, type Swatch } from './colorPaletteUtils';
import css from './VisualBuilder.module.css';

const RECENT_KEY = 'teknikoai:visual-builder:recent-colors:v1';
const RECENT_LIMIT = 18;
const ThemeContext = createContext<{brand: BrandColors; document: string[]; recent: string[]; remember: (color: string) => void; clearRecent: () => void}>({brand:BRAND_DEFAULTS,document:[],recent:[],remember:()=>{},clearRecent:()=>{}});

export function ColorPaletteProvider({design,children}:{design:VisualDesign;children:React.ReactNode}) {
  const [brand,setBrand]=useState(BRAND_DEFAULTS);
  const [recent,setRecent]=useState<string[]>([]);
  const [loaded,setLoaded]=useState(false);
  useEffect(()=>{
    const root=document.documentElement;
    const readTheme=()=>{
      const style=getComputedStyle(root);
      const read=(key:string,fallback:string)=>normalizeHex(style.getPropertyValue(key))||fallback;
      const next:BrandColors={primary:read('--color-primary',BRAND_DEFAULTS.primary),secondary:read('--color-secondary',BRAND_DEFAULTS.secondary),accent:read('--color-accent',BRAND_DEFAULTS.accent),hover:read('--color-accent-hover',BRAND_DEFAULTS.hover),light:read('--color-accent-light',BRAND_DEFAULTS.light)};
      setBrand(prev=>JSON.stringify(prev)===JSON.stringify(next)?prev:next);
    };
    readTheme();
    const observer=new MutationObserver(readTheme);
    observer.observe(root,{attributes:true,attributeFilter:['style','class']});
    try {const stored=JSON.parse(window.localStorage.getItem(RECENT_KEY)||'[]');if(Array.isArray(stored))setRecent(uniqueColors(stored,RECENT_LIMIT));}catch{/* storage may be unavailable */}
    setLoaded(true);
    return ()=>observer.disconnect();
  },[]);
  const saveRecent=(colors:string[])=>{try{window.localStorage.setItem(RECENT_KEY,JSON.stringify(colors));}catch{/* optional local storage */}};
  const remember=(color:string)=>{const hex=normalizeHex(color);if(hex)setRecent(prev=>uniqueColors([hex,...prev],RECENT_LIMIT));};
  useEffect(()=>{if(loaded)saveRecent(recent);},[recent,loaded]);
  const clearRecent=()=>setRecent([]);
  const used=useMemo(()=>documentColors(design),[design]);
  return <ThemeContext.Provider value={{brand,document:used,recent,remember,clearRecent}}>{children}</ThemeContext.Provider>;
}

function Swatches({colors,value,onPick}:{colors:Swatch[];value:string;onPick:(color:string)=>void}) {
  return <div className={css.swatchGrid}>{colors.map(({name,color},i)=>{
    const selected=normalizeHex(value)===normalizeHex(color);
    return <button key={`${name}-${i}`} type="button" className={css.paletteSwatch} style={{backgroundColor:color,color:preferredText(color)}} aria-label={`${name}: ${color}`} title={`${name} · ${color}`} aria-pressed={selected} onClick={()=>onPick(color)}>{selected&&<span aria-hidden="true">✓</span>}</button>;
  })}</div>;
}
const named=(colors:string[])=>colors.map(color=>({name:color,color}));

export function ColorField({label,value,onChange,transparent=false}:{label:string;value:string;onChange:(v:string)=>void;transparent?:boolean}) {
  const {brand,document:used,recent,remember,clearRecent}=useContext(ThemeContext);
  const [draft,setDraft]=useState(value);
  const draftRef=useRef(value);
  const dirty=useRef(false);
  const editing=useRef(false);
  const [open,setOpen]=useState(false);
  const [search,setSearch]=useState('');
  const [showAll,setShowAll]=useState(false);
  const hex=normalizeHex(value)||'#ffffff';
  useEffect(()=>{if(!editing.current){draftRef.current=value;setDraft(value);}},[value]);
  const pick=(color:string)=>{const next=color==='transparent'&&transparent?color:normalizeHex(color);if(!next)return;editing.current=false;dirty.current=false;draftRef.current=next;setDraft(next);remember(next);if(next!==value)onChange(next);};
  const finish=()=>{editing.current=false;if(!dirty.current)return;dirty.current=false;const input=draftRef.current;const next=input.trim().toLowerCase()==='transparent'&&transparent?'transparent':normalizeHex(input);if(next)pick(next);else{draftRef.current=value;setDraft(value);}};
  const brandColors=brandSwatches(brand);
  const q=search.trim().toLowerCase();
  const filtered=q?[...brandColors,...WEBSITE_BLUES,...COLOR_GROUPS.flatMap(group=>group.colors),...named(used),...named(recent)].filter(c=>c.name.toLowerCase().includes(q)||c.color.includes(q)):[];
  const section=(name:string,colors:Swatch[])=>colors.length>0?<div className={css.paletteGroup}><div className={css.paletteHeading}>{name}</div><Swatches colors={colors} value={value} onPick={pick}/></div>:null;
  return <div className={`${css.field} ${css.paletteField}`}>
    <span>{label}</span>
    <div className={css.colorRow}>
      <input aria-label={`${label} custom color picker`} title="Choose any color" type="color" value={hex} onChange={e=>pick(e.target.value)}/>
      <input aria-label={`${label} hex value`} type="text" value={draft} maxLength={11} placeholder="#102f68" onFocus={()=>{editing.current=true;}} onChange={e=>{const v=e.target.value;dirty.current=true;draftRef.current=v;setDraft(v);const full=/^#?[0-9a-f]{6}$/i.test(v.trim())?normalizeHex(v):null;if(full){dirty.current=false;remember(full);if(full!==value)onChange(full);}}} onBlur={finish} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur();}if(e.key==='Escape'){editing.current=false;dirty.current=false;draftRef.current=value;setDraft(value);e.stopPropagation();}}}/>
      <button type="button" className={`${css.tool} ${css.paletteToggle}`} aria-expanded={open} onClick={()=>setOpen(v=>!v)} title="Open website colors and palettes">{open?'Close':'Colors ▾'}</button>
    </div>
    {transparent&&<button type="button" aria-pressed={value==='transparent'} className={`${css.tool} ${css.transparentChoice}`} onClick={()=>pick('transparent')}><span className={css.checkerSwatch}/> Transparent {value==='transparent'?'✓':''}</button>}
    {!open&&<div className={css.quickPalette}>{section('Website colors · click to apply',brandColors)}</div>}
    {open&&<div className={css.palettePanel} aria-label={`${label} color palette`}>
      <div className={css.paletteHeader}><strong>Color palettes</strong><span>{hex.toUpperCase()}</span></div>
      <input type="search" value={search} onChange={e=>setSearch(e.target.value)} aria-label={`Search ${label} colors`} placeholder="Search name or hex…"/>
      {q?<>{section('Search results',filtered)}{!filtered.length&&<p className={css.notice}>No preset matches. Use the custom color picker or enter a HEX code.</p>}</>:<>
        {section('Website brand colors',brandColors)}
        <p className={css.paletteHint}>Uses your current website theme. Navy, blue and light surfaces keep pages consistent.</p>
        {section('Colors used on this page',named(showAll?used:used.slice(0,18)))}
        {used.length>18&&<button type="button" className={css.paletteTextButton} onClick={()=>setShowAll(v=>!v)}>{showAll?'Show fewer':`Show all ${used.length} colors`}</button>}
        {!!recent.length&&<div className={css.paletteGroup}><div className={css.paletteHeading}>Recently used <button type="button" className={css.paletteTextButton} onClick={clearRecent}>Clear</button></div><Swatches colors={named(recent)} value={value} onPick={pick}/></div>}
        {section('Tints & shades of selected color',shades(value==='transparent'?brand.accent:hex))}
        {section('TeknikoAI blue scale',WEBSITE_BLUES)}
        {COLOR_GROUPS.map(group=><React.Fragment key={group.name}>{section(group.name,group.colors)}</React.Fragment>)}
      </>}
      {value!=='transparent'&&<div className={css.contrastPreview} style={{background:hex,color:preferredText(hex)}}>Aa · Suggested contrasting text <strong>{preferredText(hex).toUpperCase()}</strong></div>}
    </div>}
  </div>;
}

export function GradientChoices({onSelect}:{onSelect:(preset:GradientPreset)=>void}) {
  const {brand,remember}=useContext(ThemeContext);
  return <div className={css.gradientPanel}><div className={css.paletteHeading}>Matching gradient presets</div><div className={css.gradientGrid}>{gradients(brand).map(p=><button key={p.name} type="button" className={css.gradientChoice} title={`${p.name}: ${p.start} → ${p.end}`} onClick={()=>{remember(p.end);remember(p.start);onSelect(p);}}><span className={css.gradientSample} style={{backgroundImage:`linear-gradient(${p.angle}deg, ${p.start}, ${p.end})`}}/><span>{p.name}</span></button>)}</div></div>;
}
