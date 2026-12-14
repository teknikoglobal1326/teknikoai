import type { VisualDesign, ElementStyle, Fill } from '@/types/visualDesign';

export type Swatch = { name: string; color: string };
export type GradientPreset = { name: string; start: string; end: string; angle: number };
export type BrandColors = { primary: string; secondary: string; accent: string; hover: string; light: string };
export const BRAND_DEFAULTS: BrandColors = { primary: '#102f68', secondary: '#155eef', accent: '#155eef', hover: '#114ec9', light: '#eef4ff' };
export const normalizeHex = (input: unknown): string | null => {
  if (typeof input !== 'string') return null;
  const value = input.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(value)) return '#' + value.split('').map(c => c + c).join('');
  return /^[0-9a-f]{6}$/.test(value) ? '#' + value : null;
};
export const rgb = (value: string): [number, number, number] => {
  const hex = normalizeHex(value) || '#ffffff';
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
};
export const fromRgb = (values: number[]): string => '#' + [0,1,2].map(i => Math.max(0, Math.min(255, Math.round(Number.isFinite(values[i]) ? values[i] : 0))).toString(16).padStart(2, '0')).join('');
export function mix(a: string, b: string, amount: number): string {
  const aa = rgb(a), bb = rgb(b), t = Math.max(0, Math.min(1, amount));
  return fromRgb(aa.map((v, i) => v + (bb[i] - v) * t));
}
export function uniqueColors(values: unknown[], limit = 150): string[] {
  const out = new Set<string>();
  for (const v of values) {
    const hex = normalizeHex(v);
    if (hex) out.add(hex);
    if (out.size >= limit) break;
  }
  return Array.from(out);
}
export function documentColors(design: VisualDesign): string[] {
  const colors: unknown[] = [];
  const fill = (f?: Fill) => { if (f?.mode === 'gradient') colors.push(f.endColor); };
  const style = (s: ElementStyle) => { colors.push(s.color, s.background, s.borderColor, s.cardDescriptionColor, s.shadowDetail?.color); fill(s.fill); Object.values(s.textParts||{}).forEach(t=>colors.push(t?.color)); };
  colors.push(design.background); fill(design.fill);
  colors.push(...Object.values(design.legacyAppearance||{}));
  Object.values(design.legacyTypography||{}).forEach(t=>colors.push(t.color));
  Object.values(design.deviceBackgrounds || {}).forEach(b => { if (b) { colors.push(b.color); fill(b.fill); } });
  design.elements.forEach(e => { style(e.style); Object.values(e.styles || {}).forEach(s => { if (s) style(s); }); });
  return uniqueColors(colors);
}
const swatches = (names: string[], colors: string[]): Swatch[] => colors.map((color, i) => ({ color, name: names[i] || color }));
export function brandSwatches(b: BrandColors): Swatch[] {
  return swatches(['Primary / navy','Secondary','Accent / CTA','Accent hover','Light accent','Deep navy','White','Body text','Muted text','Page surface','Card border'], [b.primary,b.secondary,b.accent,b.hover,b.light,mix(b.primary,'#000000',0.36),'#ffffff','#1e293b','#64748b','#f8fafc','#e2e8f0']);
}
export const WEBSITE_BLUES = swatches(['50','100','200','300','400','500','600','700','800','900','950'].map(v=>'Website navy '+v), ['#eef4ff','#dce8ff','#bfd4ff','#93b6ff','#5e8eff','#356df8','#155eef','#134bc7','#133a99','#102f68','#0a1f47']);
export const COLOR_GROUPS: { name: string; colors: Swatch[] }[] = [
  {name:'Neutrals',colors:swatches(['White','Off-white','Mist','Light gray','Gray','Slate','Dark slate','Ink','Black'],['#ffffff','#f8fafc','#f1f5f9','#cbd5e1','#94a3b8','#64748b','#334155','#0f172a','#000000'])},
  {name:'Tech & education',colors:swatches(['Sky','Cyan','Teal','Mint','Indigo','Violet','Lavender','Emerald'],['#0284c7','#0891b2','#0d9488','#a7f3d0','#4f46e5','#7c3aed','#e0e7ff','#059669'])},
  {name:'Soft section backgrounds',colors:swatches(['Ice blue','Sky mist','Cyan mist','Mint mist','Lavender','Soft peach','Warm ivory','Rose mist'],['#eef4ff','#e0f2fe','#ecfeff','#ecfdf5','#f5f3ff','#fff7ed','#fffbeb','#fff1f2'])},
  {name:'Warm & creative accents',colors:swatches(['Coral','Terracotta','Peach','Gold','Lemon','Lime','Plum','Pink','Dusty rose','Sand'],['#f87171','#b45309','#fdba74','#ca8a04','#fde047','#84cc16','#9333ea','#ec4899','#be567c','#d6b89c'])},
  {name:'Highlights & status',colors:swatches(['Success','Green','Warning','Amber','Orange','Error','Rose','Magenta'],['#16a34a','#15803d','#d97706','#fbbf24','#ea580c','#dc2626','#e11d48','#be185d'])},
];
export function shades(color: string): Swatch[] {
  const base = normalizeHex(color) || BRAND_DEFAULTS.accent;
  return swatches(['Lightest','Very light','Light','Soft','Base','Deep','Darker','Darkest'],[mix(base,'#ffffff',.95),mix(base,'#ffffff',.82),mix(base,'#ffffff',.6),mix(base,'#ffffff',.3),base,mix(base,'#000000',.2),mix(base,'#000000',.4),mix(base,'#000000',.65)]);
}
export function gradients(b: BrandColors): GradientPreset[] {
  return [
    {name:'TeknikoAI signature',start:b.primary,end:b.accent,angle:135},
    {name:'Deep navy',start:mix(b.primary,'#000000',.4),end:b.primary,angle:135},
    {name:'Blue horizon',start:b.accent,end:'#38bdf8',angle:120},
    {name:'Soft brand wash',start:b.light,end:'#ffffff',angle:135},
    {name:'Modern tech',start:b.primary,end:'#4f46e5',angle:135},
    {name:'Ocean',start:'#075985',end:'#0d9488',angle:135},
    {name:'Fresh learning',start:'#ecfeff',end:'#ecfdf5',angle:135},
    {name:'Quiet slate',start:'#f8fafc',end:'#dbeafe',angle:135},
  ];
}
export function contrast(a:string,b:string):number {
  const lum=(c:string)=>rgb(c).map(v=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
export const preferredText = (background:string) => contrast('#ffffff',background)>=contrast('#0f172a',background)?'#ffffff':'#0f172a';
