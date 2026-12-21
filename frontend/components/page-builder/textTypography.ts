import type { CSSProperties } from 'react';
import type { TextStyle, VisualDesign } from '@/types/visualDesign';
export function textCss(t?:TextStyle):CSSProperties {
 if(!t)return {};
 const css:CSSProperties = {fontFamily:t.font?`${t.font}, Arial, sans-serif`:undefined,fontSize:t.size,fontWeight:t.weight,color:t.color,textAlign:t.align,lineHeight:t.lineHeight,letterSpacing:t.spacing,fontStyle:t.italic===undefined?undefined:t.italic?'italic':'normal',textDecoration:t.decoration};
 return Object.fromEntries(Object.entries(css).filter(([,v])=>v!==undefined)) as CSSProperties;
}
export function legacyText(design:VisualDesign|undefined|null,key:string,color?:string) {
 const t=design?.legacyTypography?.[key]; return {...textCss(t),color:t?.color??color};
}
export function remapTypography<T extends {visualDesign?:VisualDesign|null}>(page:T, map:(key:string)=>string|null):T {
 const design=page.visualDesign;if(!design||(!design.legacyTypography&&!design.legacyImages))return page;
 const remap=<V,>(styles:Record<string,V>)=>Object.fromEntries(Object.entries(styles).flatMap(([key,style])=>{const dest=map(key);return dest===null?[]:[[dest,style]];})) as Record<string,V>;
 return {...page,visualDesign:{...design,...(design.legacyTypography?{legacyTypography:remap(design.legacyTypography)}:{}),...(design.legacyImages?{legacyImages:remap(design.legacyImages)}:{})}};
}
export function moveSectionKey(key:string, map:(index:number,rest:string)=>string|null):string|null {
 const m=/^section\.(\d+)\.(.+)$/.exec(key);return m?map(Number(m[1]),m[2]):key;
}
export function moveCardKey(key:string,section:number,map:(index:number)=>number|null):string|null {
 const m=/^section\.(\d+)\.card\.(\d+)\.(.+)$/.exec(key);if(!m||Number(m[1])!==section)return key;
 const next=map(Number(m[2]));return next===null?null:`section.${section}.card.${next}.${m[3]}`;
}
