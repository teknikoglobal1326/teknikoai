import { DEFAULT_STYLE, DEFAULT_FILL, DEVICES, WIDTHS, MAX_HEIGHT, LIMIT, safeUrl, type Device, type Kind, type DesignElement, type VisualDesign, type Rect, type ElementStyle, type Fill, type TextStyle } from '@/types/visualDesign';
import type { PageContent } from '@/types';
export const emptyDesign = ():VisualDesign => ({version:1,background:'#ffffff',height:{desktop:600,tablet:600,mobile:600},elements:[]});
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export const rounded=(n:number)=>Math.round(n);
export function clampRect(rect:Rect,device:Device):Rect {
 const w=clamp(rounded(rect.w),24,WIDTHS[device]); const h=clamp(rounded(rect.h),20,MAX_HEIGHT);
 return {...rect,w,h,x:clamp(rounded(rect.x),0,WIDTHS[device]-w),y:clamp(rounded(rect.y),0,MAX_HEIGHT-h)};
}
export const getStyle=(e:DesignElement,d:Device)=>e.styles?.[d]||e.style;
export function getPageFill(design:VisualDesign,device:Device){ return design.deviceBackgrounds?.[device] || {color:design.background,fill:design.fill}; }
export function fillCss(color:string,fill?:Fill,resolve:(url:string)=>string=(url)=>url){
 const f=fill||DEFAULT_FILL;const url=f.mode==='image'?safeUrl(f.image):'';
 return {backgroundColor:color,backgroundImage:f.mode==='gradient'?`linear-gradient(${f.angle}deg, ${color}, ${f.endColor})`:url?`url(${JSON.stringify(resolve(url))})`:'none',backgroundSize:f.size,backgroundPosition:f.position,backgroundRepeat:f.repeat};
}
export const pageHeight=(design:VisualDesign,d:Device)=>Math.max(design.height[d],...design.elements.filter(e=>!e.layouts[d].hidden).map(e=>e.layouts[d].y+e.layouts[d].h+16),200);
const id=()=>typeof crypto!=='undefined'&&'randomUUID' in crypto?crypto.randomUUID():`el-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const labels:Record<Kind,string>={heading:'Your heading',text:'Add your text here',image:'',button:'Learn more',card:'Course title',box:'',section:'',divider:'',video:'',stat:'100%'};
export function makeElement(design:VisualDesign,kind:Kind,device:Device,point?:{x:number;y:number},props:Partial<DesignElement>={}):DesignElement {
 const style:ElementStyle={...DEFAULT_STYLE,...(kind==='heading'?{size:32,weight:700}:kind==='button'?{background:'#155eef',color:'#ffffff',weight:600,align:'center',radius:8}:kind==='card'?{size:16,background:'#ffffff',border:1,radius:10,shadow:true}:kind==='section'?{background:'#eef4ff',padding:0}:kind==='box'?{background:'#f1f5f9',radius:8}:kind==='divider'?{background:'#cbd5e1',padding:0}:kind==='stat'?{size:32,weight:700,align:'center',background:'#eef4ff',radius:8}:{}),...props.style};
 const layouts={} as Record<Device,Rect>;
 for(const d of DEVICES){const width=WIDTHS[d];const w=kind==='section'?width:Math.min(width-32,kind==='button'?220:kind==='heading'||kind==='text'||kind==='divider'?width-32:kind==='image'||kind==='video'?500:kind==='box'?500:320);const h=kind==='heading'?90:kind==='text'?140:kind==='button'?56:kind==='divider'?8:kind==='image'||kind==='video'?280:kind==='card'?340:kind==='stat'?120:kind==='section'?360:200;const bottom=Math.max(16,...design.elements.map(e=>e.layouts[d].y+e.layouts[d].h+16));layouts[d]=clampRect({x:kind==='section'?0:d===device&&point?point.x:16,y:d===device&&point?point.y:bottom,w,h,hidden:false},d);}
 return {id:id(),kind,text:labels[kind],description:kind==='card'?'Course description':kind==='stat'?'Label':'',src:'',href:kind==='button'?'/courses':'',alt:'',tag:'',meta:'',...props,style,layouts:props.layouts||layouts};
}
export function addElement(design:VisualDesign,kind:Kind,device:Device,point?:{x:number;y:number}):VisualDesign { if(design.elements.length>=LIMIT)return design;const e=makeElement(design,kind,device,point);return {...design,elements:[...design.elements,e]}; }
export function addCardGrid(design:VisualDesign,count:number):VisualDesign {
 count=Math.min(count,LIMIT-design.elements.length);if(count<=0)return design;
 const bottom=Object.fromEntries(DEVICES.map(d=>[d,Math.max(16,...design.elements.map(e=>e.layouts[d].y+e.layouts[d].h+16))])) as Record<Device,number>;
 const elements=Array.from({length:count},(_,i)=>{const e=makeElement(design,'card','desktop');for(const d of DEVICES){const cols=d==='desktop'?3:d==='tablet'?2:1;const gap=16;const w=Math.floor((WIDTHS[d]-gap*(cols+1))/cols);e.layouts[d]=clampRect({x:gap+(i%cols)*(w+gap),y:bottom[d]+Math.floor(i/cols)*356,w,h:340,hidden:false},d);}e.text=`Course ${i+1}`;return e;});return {...design,elements:[...design.elements,...elements]};
}
export function updateElement(design:VisualDesign,id:string,patch:Partial<DesignElement>):VisualDesign {return {...design,elements:design.elements.map(e=>e.id===id?{...e,...patch}:e)};}
export function duplicateElement(design:VisualDesign,source:DesignElement):VisualDesign {if(design.elements.length>=LIMIT)return design;const e:DesignElement={...source,id:id(),layouts:Object.fromEntries(DEVICES.map(d=>[d,clampRect({...source.layouts[d],x:source.layouts[d].x+16,y:source.layouts[d].y+16},d)])) as Record<Device,Rect>};return {...design,elements:[...design.elements,e]};}
// Import existing CMS fields without deleting the original fallback content.
export function importLegacy(page:Omit<PageContent,'_id'>):VisualDesign {
 let design=emptyDesign();
 const append=(kind:Kind,props:Partial<DesignElement>)=>{if(design.elements.length>=LIMIT)throw new Error('This page has too many content blocks to import automatically.');const e=makeElement(design,kind,'desktop',undefined,props);for(const d of DEVICES){const r=e.layouts[d];if(kind==='text'||kind==='heading'){const s=e.style;const chars=Math.max(10,Math.floor((r.w-2*s.padding)/(s.size*.54)));const lines=(e.text||'').split('\n').reduce((n,line)=>n+Math.max(1,Math.ceil(line.length/chars)),0);r.h=Math.max(r.h,Math.ceil(lines*s.size*s.lineHeight+2*s.padding+24));}if(r.y+r.h>MAX_HEIGHT)throw new Error('This page exceeds the maximum visual canvas height.');}design={...design,elements:[...design.elements,e]};};
 if(page.title)append('heading',{text:page.title,style:{...DEFAULT_STYLE,size:32,weight:700}});
 if(page.subtitle)append('text',{text:page.subtitle});
 if(page.heroImage)append('image',{src:safeUrl(page.heroImage),alt:page.title});
 if(page.content)append('text',{text:page.content});
 for(const sec of page.sections||[]){if(sec.heading)append('heading',{text:sec.heading,style:{...DEFAULT_STYLE,size:24,weight:700}});if(sec.body)append('text',{text:sec.body});if(sec.image)append('image',{src:safeUrl(sec.image),alt:sec.heading});if(sec.items?.length){if(design.elements.length+sec.items.length>LIMIT)throw new Error('This page has too many cards to import automatically.');const start=design.elements.length;design=addCardGrid(design,sec.items.length);design.elements.slice(start).forEach((e,i)=>{const item=sec.items![i];e.text=item.title||'';e.description=item.description||'';e.src=safeUrl(item.image||'');e.alt=item.title||'';e.meta=item.meta||'';e.tag=item.tag||'';});}}
 return design;
}

// Global changes must not disappear under a previously saved device override.
// Preserve every unrelated property on those devices.
export function applyElementStyle(design:VisualDesign,id:string,device:Device,onlyDevice:boolean,patch:Partial<ElementStyle>):VisualDesign {
 const e=design.elements.find(el=>el.id===id); if(!e)return design;
 if(onlyDevice)return updateElement(design,id,{styles:{...e.styles,[device]:{...getStyle(e,device),...patch}}});
 const styles=e.styles?{...e.styles}:undefined;
 if(styles)for(const d of DEVICES){const old=styles[d];if(old)styles[d]={...old,...patch};}
 return updateElement(design,id,{style:{...e.style,...patch},...(styles?{styles}:{})});
}
export function applyPageBackground(design:VisualDesign,device:Device,onlyDevice:boolean,color:string,fill:Fill):VisualDesign {
 if(onlyDevice)return {...design,deviceBackgrounds:{...design.deviceBackgrounds,[device]:{color,fill}}};
 const deviceBackgrounds=design.deviceBackgrounds?{...design.deviceBackgrounds}:undefined;
 if(deviceBackgrounds)for(const d of DEVICES){if(deviceBackgrounds[d])deviceBackgrounds[d]={color,fill};}
 return {...design,background:color,fill,...(deviceBackgrounds?{deviceBackgrounds}:{})};
}

export function applyTextPart(design:VisualDesign,id:string,device:Device,onlyDevice:boolean,part:'description'|'tag'|'meta',patch:TextStyle|null):VisualDesign {
 const e=design.elements.find(el=>el.id===id);if(!e)return design;
 const apply=(style:ElementStyle):ElementStyle=>{const parts={...style.textParts};if(patch===null)delete parts[part];else parts[part]={...parts[part],...patch};return {...style,textParts:parts};};
 if(onlyDevice)return updateElement(design,id,{styles:{...e.styles,[device]:apply(getStyle(e,device))}});
 const styles=e.styles?{...e.styles}:undefined;
 if(styles)for(const d of DEVICES){const old=styles[d];if(old)styles[d]=apply(old);}
 return updateElement(design,id,{style:apply(e.style),...(styles?{styles}:{})});
}
