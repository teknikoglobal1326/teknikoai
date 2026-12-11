'use client';
import React,{useEffect,useRef,useState} from 'react';
import { FONTS, type TextStyle } from '@/types/visualDesign';
import { ColorField } from './ColorPalette';
import css from './VisualBuilder.module.css';
function Numeric({label,value,min,max,step=1,onChange}:{label:string;value:number;min:number;max:number;step?:number;onChange:(n:number)=>void}){
 const [draft,setDraft]=useState(String(value));const focused=useRef(false);
 useEffect(()=>{if(!focused.current)setDraft(String(value));},[value]);
 return <label className={css.field}>{label}<input type="number" min={min} max={max} step={step} value={draft} onFocus={()=>{focused.current=true;}} onChange={e=>{setDraft(e.target.value);const n=e.target.valueAsNumber;if(Number.isFinite(n)&&n>=min&&n<=max&&e.currentTarget.validity.valid)onChange(n);}} onBlur={()=>{focused.current=false;setDraft(String(value));}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur();}}}/></label>;
}
export default function TextTypographyEditor({label,value,defaults,onChange,onReset}:{label:string;value?:TextStyle;defaults:Required<Pick<TextStyle,'font'|'size'|'weight'|'color'>>;onChange:(patch:Partial<TextStyle>)=>void;onReset:()=>void}){
 const t={align:'left' as const,lineHeight:1.5,spacing:0,italic:false,decoration:'none' as const,...defaults,...value};
 return <details className="min-w-0 rounded-lg border border-blue-100 bg-white p-3"><summary className="cursor-pointer text-[14px] font-semibold text-[#102f68]">{label} · Font, size &amp; color</summary>
 <div className="mt-3 grid min-w-0 gap-3"><div className={css.fields}>
 <label className={css.field}>Font family<select value={t.font} onChange={e=>onChange({font:e.target.value as TextStyle['font']})}>{FONTS.map(f=><option key={f}>{f}</option>)}</select></label>
 <Numeric label="Font size (px)" value={t.size} min={8} max={180} onChange={size=>onChange({size})}/>
 <label className={css.field}>Font weight<select value={t.weight} onChange={e=>onChange({weight:Number(e.target.value)})}>{[100,200,300,400,500,600,700,800,900].map(w=><option key={w}>{w}</option>)}</select></label>
 <label className={css.field}>Alignment<select value={t.align} onChange={e=>onChange({align:e.target.value as TextStyle['align']})}>{['left','center','right','justify'].map(a=><option key={a}>{a}</option>)}</select></label>
 <Numeric label="Line height" value={t.lineHeight} min={.8} max={3} step={.1} onChange={lineHeight=>onChange({lineHeight})}/>
 <Numeric label="Letter spacing (px)" value={t.spacing} min={-4} max={20} step={.1} onChange={spacing=>onChange({spacing})}/>
 <label className={css.field}>Italic<input type="checkbox" checked={t.italic} onChange={e=>onChange({italic:e.target.checked})}/></label>
 <label className={css.field}>Decoration<select value={t.decoration} onChange={e=>onChange({decoration:e.target.value as TextStyle['decoration']})}>{['none','underline','line-through'].map(d=><option key={d}>{d}</option>)}</select></label></div>
 <ColorField label="Text color" value={t.color} onChange={color=>onChange({color})}/>
 <button type="button" className="btn-outline self-start" onClick={onReset}>Reset this text style</button></div></details>;
}
