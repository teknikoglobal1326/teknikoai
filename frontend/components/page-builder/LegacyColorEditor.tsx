'use client';
import React from 'react';
import { LEGACY_COLORS, type VisualDesign, type LegacyAppearance } from '@/types/visualDesign';
import { emptyDesign } from './designUtils';
import { ColorField, ColorPaletteProvider } from './ColorPalette';
import css from './VisualBuilder.module.css';

const groups: { title:string; fields: [keyof typeof LEGACY_COLORS,string][] }[] = [
 {title:'Page and sections',fields:[['pageBackground','Page background'],['mainBackground','Main text box background'],['sectionBackground','Section background'],['heading','Section heading color'],['body','Body text color']]},
 {title:'Title banner',fields:[['bannerStart','Gradient start'],['bannerEnd','Gradient end'],['bannerTitle','Title color'],['bannerSubtitle','Subtitle color']]},
 {title:'Cards and tags',fields:[['cardBackground','Card background'],['cardTitle','Card title'],['cardText','Card description'],['cardBorder','Card border'],['accent','Icon and accent color'],['tagBackground','Tag background']]},
 {title:'Call to action and buttons',fields:[['ctaBackground','CTA background'],['ctaHeading','CTA title'],['ctaText','CTA text'],['buttonBackground','Button background'],['buttonText','Button text']]},
];
export default function LegacyColorEditor({design,onChange,disabled}:{design?:VisualDesign|null;onChange:(next:VisualDesign|null)=>void;disabled:boolean}){
 const appearance=design?.legacyAppearance;
 const current:LegacyAppearance=appearance||{};
 const nextDesign=(next:LegacyAppearance):VisualDesign=>({...emptyDesign(),...design,legacyAppearance:next});
 return <section className="space-y-3 rounded-xl border p-4" aria-label="Page colors">
  <h3 className="font-bold text-[#102f68]">Page colors — keep existing layout</h3>
  <p className={css.notice}>Change colors without converting or repositioning existing content. Preview changes on the right. Each setting applies to this CMS page only.</p>
  <fieldset disabled={disabled}>
  <ColorPaletteProvider design={design||emptyDesign()}><div className={css.legacyColorGroups}>
   {groups.map((group,index)=><details key={group.title} open={index===0?true:undefined}><summary>{group.title}</summary><div>{group.fields.map(([key,label])=><ColorField key={key} label={label} value={current[key]??LEGACY_COLORS[key]} transparent={key==='sectionBackground'||key==='mainBackground'||key==='cardBackground'||key==='ctaBackground'||key==='pageBackground'} onChange={color=>onChange(nextDesign({...current,[key]:color}))}/>)}</div></details>)}
  </div></ColorPaletteProvider>
  {appearance&&<button type="button" className="btn-outline mt-3" onClick={()=>onChange((design?.legacyTypography||design?.legacyImages)?nextDesign({}):null)}>Reset to website default colors</button>}
  </fieldset>
 </section>;
}
