// Versioned, bounded design format. No HTML, JavaScript or arbitrary CSS is stored.
export const DEVICES = ['desktop', 'tablet', 'mobile'] as const;
export type Device = typeof DEVICES[number];
export const WIDTHS: Record<Device, number> = { desktop: 1200, tablet: 800, mobile: 390 };
export const KINDS = ['heading','text','image','button','card','box','section','divider','video','stat'] as const;
export type Kind = typeof KINDS[number];
export const FONTS = ['Roboto','Arial','Georgia','Verdana','Trebuchet MS','Times New Roman','Courier New','system-ui'] as const;
export type Font = typeof FONTS[number];
export type Rect = { x:number; y:number; w:number; h:number; hidden:boolean };
export type Fill = { mode:'solid'|'gradient'|'image'; endColor:string; angle:number; image:string; size:'cover'|'contain'|'auto'; position:'center'|'top'|'bottom'|'left'|'right'; repeat:'no-repeat'|'repeat'|'repeat-x'|'repeat-y' };
export const DEFAULT_FILL:Fill={mode:'solid',endColor:'#155eef',angle:135,image:'',size:'cover',position:'center',repeat:'no-repeat'};
export type Sides = { top:number; right:number; bottom:number; left:number };
export type Shadow = { x:number; y:number; blur:number; spread:number; color:string; opacity:number };
export const DEFAULT_SHADOW:Shadow={x:0,y:6,blur:20,spread:0,color:'#0f172a',opacity:16};
export type TextStyle = { font?:Font; size?:number; weight?:number; color?:string; align?:'left'|'center'|'right'|'justify'; lineHeight?:number; spacing?:number; italic?:boolean; decoration?:'none'|'underline'|'line-through' };
export type LegacyTypography = Record<string,TextStyle>;
export type LegacyImageStyle = { radius?: number; borderWidth?: number; borderColor?: string; borderStyle?: 'solid'|'dashed'|'dotted'|'double'; shadow?: 'none'|'soft'|'glow'; gap?: number; gallery?: string[]; direction?: 'horizontal'|'vertical';  width:number; unit:'%'|'px'; height:'default'|'auto'|number; align:'left'|'center'|'right'; fit:'default'|'cover'|'contain'|'fill'; position:'center'|'top'|'bottom'|'left'|'right'|'top left'|'top right'|'bottom left'|'bottom right' };
export type LegacyImages = Record<string,LegacyImageStyle>;
export type ElementStyle = { font:Font; size:number; weight:number; color:string; background:string; align:'left'|'center'|'right'|'justify'; lineHeight:number; spacing:number; padding:number; radius:number; border:number; borderColor:string; shadow:boolean; opacity:number; fit:'cover'|'contain'|'fill'; imagePosition:'center'|'top'|'bottom'|'left'|'right'; imageHeight:number; fill?:Fill; paddingSides?:Sides; borderStyle?:'solid'|'dashed'|'dotted'|'double'; shadowDetail?:Shadow; verticalAlign?:'top'|'center'|'bottom'; italic?:boolean; decoration?:'none'|'underline'|'line-through'; cardDescriptionColor?:string; cardDescriptionSize?:number; textParts?:Partial<Record<"description"|"tag"|"meta",TextStyle>> };
export type DesignElement = { id:string; kind:Kind; text:string; description:string; src:string; href:string; alt:string; tag:string; meta:string; style:ElementStyle; layouts:Record<Device,Rect>; styles?:Partial<Record<Device,ElementStyle>> };
// Optional color-only mode for original CMS layouts. Stored in the existing design JSON.
export const LEGACY_COLORS = {
 pageBackground:'#ffffff', bannerStart:'#102f68', bannerEnd:'#155eef', bannerTitle:'#ffffff', bannerSubtitle:'#dbeafe',
 mainBackground:'#ffffff', sectionBackground:'transparent', heading:'#102f68', body:'#475569', cardBackground:'#ffffff',
 cardTitle:'#102f68', cardText:'#475569', cardBorder:'#e2e8f0', accent:'#155eef', tagBackground:'#eef4ff',
 ctaBackground:'#eef4ff', ctaHeading:'#102f68', ctaText:'#475569', buttonBackground:'#155eef', buttonText:'#ffffff',
} as const;
export type LegacyAppearance = Partial<Record<keyof typeof LEGACY_COLORS,string>>;
export type VisualDesign = { version:1; legacyAppearance?:LegacyAppearance; legacyTypography?:LegacyTypography; legacyImages?:LegacyImages; background:string; fill?:Fill; deviceBackgrounds?:Partial<Record<Device,{color:string;fill?:Fill}>>; height:Record<Device,number>; elements:DesignElement[] };
export const LIMIT=150;
export const MAX_HEIGHT=30000;
export const DEFAULT_STYLE:ElementStyle={font:'Roboto',size:14,weight:400,color:'#102f68',background:'transparent',align:'left',lineHeight:1.5,spacing:0,padding:12,radius:0,border:0,borderColor:'#cbd5e1',shadow:false,opacity:100,fit:'cover',imagePosition:'center',imageHeight:150};
export function validColor(v:unknown):v is string { return typeof v==='string' && (/^#[0-9a-f]{6}$/i.test(v)||v==='transparent'); }
export function safeUrl(v:string):string { const s=v.trim(); if(!s || /[\u0000-\u0020\u007f\\]/.test(s)) return ''; if(s.startsWith('/')&&!s.startsWith('//'))return s; if(/^#[a-zA-Z0-9_-]+$/.test(s))return s; if(/^[a-zA-Z0-9_-][a-zA-Z0-9_./~%?&=+#-]*$/.test(s)&&!s.includes('..'))return '/'+s; if(/^https?:\/\//i.test(s)){try{const u=new URL(s);return u.username||u.password?'':s;}catch{return '';}} return ''; }
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const num=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const str=(v:unknown,max:number):v is string=>typeof v==='string'&&v.length<=max;
const one=(v:unknown,options:readonly unknown[])=>options.includes(v);
function validFill(v:unknown):v is Fill { return obj(v)&&one(v.mode,['solid','gradient','image'])&&validColor(v.endColor)&&num(v.angle,0,360)&&str(v.image,2000)&&(!v.image||!!safeUrl(v.image))&&one(v.size,['cover','contain','auto'])&&one(v.position,['center','top','bottom','left','right'])&&one(v.repeat,['no-repeat','repeat','repeat-x','repeat-y']); }
function validSides(v:unknown):v is Sides { return obj(v)&&['top','right','bottom','left'].every(k=>num(v[k],0,200)); }
function validShadow(v:unknown):v is Shadow { return obj(v)&&num(v.x,-100,100)&&num(v.y,-100,100)&&num(v.blur,0,150)&&num(v.spread,-50,50)&&validColor(v.color)&&v.color!=='transparent'&&num(v.opacity,0,100); }
export function validTextStyle(v:unknown):v is TextStyle {
 if(!obj(v))return false;
 return Object.entries(v).every(([k,x])=>{
 switch(k){case 'font':return one(x,FONTS);case 'size':return num(x,8,180);case 'weight':return one(x,[100,200,300,400,500,600,700,800,900]);case 'color':return validColor(x)&&x!=='transparent';case 'align':return one(x,['left','center','right','justify']);case 'lineHeight':return num(x,.8,3);case 'spacing':return num(x,-4,20);case 'italic':return typeof x==='boolean';case 'decoration':return one(x,['none','underline','line-through']);default:return false;}
 });
}
export function validTypographyKey(k:string){return /^(title|subtitle|main|ctaHeading|ctaText|contactButton|applyButton|section\.(0|[1-9]\d{0,3})\.(heading|body|card\.(0|[1-9]\d{0,3})\.(title|description|tag|meta)))$/.test(k);}
export function validImageStyle(s:unknown):s is LegacyImageStyle {
 return obj(s)&&(s.radius===undefined||num(s.radius,0,999))&&(s.borderWidth===undefined||num(s.borderWidth,0,12))&&(s.borderColor===undefined||validColor(s.borderColor))&&(s.borderStyle===undefined||one(s.borderStyle,['solid','dashed','dotted','double']))&&(s.shadow===undefined||one(s.shadow,['none','soft','glow']))&&(s.gap===undefined||num(s.gap,0,64))&&(s.direction===undefined||one(s.direction,['horizontal','vertical']))&&(s.gallery===undefined||(Array.isArray(s.gallery)&&s.gallery.length<=12&&s.gallery.every(u=>typeof u==='string'&&u.length<=2000&&!!u.trim()&&safeUrl(u))))&&one(s.unit,['%','px'])&&num(s.width,s.unit==='%'?5:24,s.unit==='%'?100:1600)&& (one(s.height,['default','auto'])||num(s.height,40,1600))&&one(s.align,['left','center','right'])&&one(s.fit,['default','cover','contain','fill'])&&one(s.position,['center','top','bottom','left','right','top left','top right','bottom left','bottom right']);
}
export function validImageKey(k:string){return /^(hero|section\.(0|[1-9]\d{0,3})\.(image|card\.(0|[1-9]\d{0,3})\.image))$/.test(k);}
function validStyle(s:unknown):s is ElementStyle { return obj(s)&&one(s.font,FONTS)&&num(s.size,8,180)&&one(s.weight,[100,200,300,400,500,600,700,800,900])&&validColor(s.color)&&validColor(s.background)&&one(s.align,['left','center','right','justify'])&&num(s.lineHeight,0.8,3)&&num(s.spacing,-4,20)&&num(s.padding,0,100)&&num(s.radius,0,200)&&num(s.border,0,20)&&validColor(s.borderColor)&&typeof s.shadow==='boolean'&&num(s.opacity,0,100)&&one(s.fit,['cover','contain','fill'])&&one(s.imagePosition,['center','top','bottom','left','right'])&&num(s.imageHeight,30,1000)
 &&(s.fill===undefined||validFill(s.fill))&&(s.paddingSides===undefined||validSides(s.paddingSides))&&(s.borderStyle===undefined||one(s.borderStyle,['solid','dashed','dotted','double']))&&(s.shadowDetail===undefined||validShadow(s.shadowDetail))&&(s.verticalAlign===undefined||one(s.verticalAlign,['top','center','bottom']))&&(s.italic===undefined||typeof s.italic==='boolean')&&(s.decoration===undefined||one(s.decoration,['none','underline','line-through']))&&(s.cardDescriptionColor===undefined||validColor(s.cardDescriptionColor))&&(s.cardDescriptionSize===undefined||num(s.cardDescriptionSize,8,180))&&(s.textParts===undefined||(obj(s.textParts)&&Object.entries(s.textParts).every(([k,v])=>one(k,["description","tag","meta"])&&validTextStyle(v)))); }
export function isVisualDesign(v:unknown):v is VisualDesign {
 if(!obj(v)||v.version!==1||!validColor(v.background)||!obj(v.height)||!Array.isArray(v.elements)||v.elements.length>LIMIT)return false;
 if(v.fill!==undefined&&!validFill(v.fill))return false;
 if(v.legacyAppearance!==undefined){const a=v.legacyAppearance;if(!obj(a)||v.elements.length!==0||!Object.entries(a).every(([k,c])=>Object.prototype.hasOwnProperty.call(LEGACY_COLORS,k)&&validColor(c)))return false;}
 if(v.legacyTypography!==undefined&&(!obj(v.legacyAppearance)||!obj(v.legacyTypography)||Object.keys(v.legacyTypography).length>2000||!Object.entries(v.legacyTypography).every(([k,t])=>validTypographyKey(k)&&validTextStyle(t))))return false;
 if(v.legacyImages!==undefined&&(!obj(v.legacyAppearance)||!obj(v.legacyImages)||Object.keys(v.legacyImages).length>2000||!Object.entries(v.legacyImages).every(([k,s])=>validImageKey(k)&&validImageStyle(s))))return false;
 if(v.deviceBackgrounds!==undefined){const b=v.deviceBackgrounds;if(!obj(b)||!DEVICES.every(d=>{const entry=b[d];return entry===undefined||(obj(entry)&&validColor(entry.color)&&(entry.fill===undefined||validFill(entry.fill)));}))return false;}
 const h=v.height; if(!DEVICES.every(d=>num(h[d],200,MAX_HEIGHT)))return false;
 const ids=new Set<string>();
 for(const e of v.elements){
  if(!obj(e)||!str(e.id,100)||!e.id||ids.has(e.id)||!one(e.kind,KINDS)||!str(e.text,40000)||!str(e.description,40000)||!str(e.src,2000)||!str(e.href,2000)||!str(e.alt,500)||!str(e.tag,300)||!str(e.meta,500)||!validStyle(e.style)||!obj(e.layouts))return false;
  if((e.src&& !safeUrl(e.src))||(e.href&&!safeUrl(e.href)))return false;
  if(e.styles!==undefined&&(!obj(e.styles)||!DEVICES.every(d=>{const s=(e.styles as Record<string,unknown>)[d];return s===undefined||validStyle(s);})))return false;
  ids.add(e.id);
  for(const d of DEVICES){const r=e.layouts[d];if(!obj(r)||!num(r.x,0,WIDTHS[d])||!num(r.y,0,MAX_HEIGHT)||!num(r.w,24,WIDTHS[d])||!num(r.h,20,MAX_HEIGHT)||r.x+r.w>WIDTHS[d]+0.01||r.y+r.h>MAX_HEIGHT||typeof r.hidden!=='boolean')return false;}
 }
 return JSON.stringify(v).length<=1_000_000;
}

export function isPublishableDesign(v:unknown):v is VisualDesign {return isVisualDesign(v)&&(v.legacyAppearance!==undefined||v.elements.length>0);}
