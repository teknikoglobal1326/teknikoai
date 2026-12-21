'use client';
import React,{useEffect,useRef,useState} from 'react';
import { resolveMediaUrl } from '@/services/api';
import { WIDTHS,safeUrl,isVisualDesign,DEFAULT_SHADOW,type Device,type DesignElement,type VisualDesign } from '@/types/visualDesign';
import { getStyle,pageHeight,fillCss,getPageFill } from './designUtils';
import styles from './VisualBuilder.module.css';
import {textCss} from './textTypography';

export function useAvailableWidth(){const ref=useRef<HTMLDivElement>(null);const [width,setWidth]=useState(0);useEffect(()=>{const el=ref.current;if(!el)return;const update=()=>setWidth(el.clientWidth);update();const ro=new ResizeObserver(update);ro.observe(el);return()=>ro.disconnect();},[]);return {ref,width};}
function Media({src,alt,style}:{src:string;alt:string;style:React.CSSProperties}){const [failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[src]);return src&&!failed?<img src={resolveMediaUrl(src)} alt={alt} style={style} onError={()=>setFailed(true)} loading="lazy"/>:<div className={styles.mediaPlaceholder} style={style}>{alt||'Image'}</div>;}
export function ElementContent({element:e,device,editing=false}:{element:DesignElement;device:Device;editing?:boolean}){
 const s=getStyle(e,device);const src=safeUrl(e.src);const href=safeUrl(e.href);
 const sh=s.shadowDetail||DEFAULT_SHADOW;const rgba=`rgba(${parseInt(sh.color.slice(1,3),16)},${parseInt(sh.color.slice(3,5),16)},${parseInt(sh.color.slice(5,7),16)},${sh.opacity/100})`;const pads=s.paddingSides;const vertical=s.verticalAlign||'top';
 const style:React.CSSProperties={...fillCss(s.background,s.fill,resolveMediaUrl),fontFamily:`${s.font}, Arial, sans-serif`,fontSize:s.size,fontWeight:s.weight,color:s.color,textAlign:s.align,lineHeight:s.lineHeight,letterSpacing:s.spacing,padding:pads?`${pads.top}px ${pads.right}px ${pads.bottom}px ${pads.left}px`:s.padding,borderRadius:s.radius,border:s.border?`${s.border}px ${s.borderStyle||'solid'} ${s.borderColor}`:undefined,boxShadow:s.shadow?`${sh.x}px ${sh.y}px ${sh.blur}px ${sh.spread}px ${rgba}`:undefined,opacity:s.opacity/100,fontStyle:s.italic?'italic':'normal',textDecoration:s.decoration||'none',...(vertical!=='top'&&!['image','video','button','stat'].includes(e.kind)?{display:'flex',flexDirection:'column',justifyContent:vertical==='center'?'center':'flex-end'}:{})};
 const imageStyle:React.CSSProperties={width:'100%',height:'100%',objectFit:s.fit,objectPosition:s.imagePosition,display:'block',borderRadius:s.radius};
 let body:React.ReactNode;
 switch(e.kind){
 case 'heading':body=<h2 style={{font:'inherit',lineHeight:'inherit',margin:0,color:'inherit'}}>{e.text}</h2>;break;
 case 'text':body=<p style={{font:'inherit',margin:0}}>{e.text}</p>;break;
 case 'image':body=<Media src={src} alt={e.alt} style={imageStyle}/>;break;
 case 'button':{const buttonStyle:React.CSSProperties={color:'inherit',justifyContent:s.align==='left'?'flex-start':s.align==='right'?'flex-end':'center',alignItems:vertical==='top'&&!s.verticalAlign?'center':vertical==='top'?'flex-start':vertical==='bottom'?'flex-end':'center',textDecoration:'inherit'};body=editing||!href?<span className={styles.buttonContent} style={buttonStyle}>{e.text}</span>:<a className={styles.buttonContent} href={href} style={buttonStyle}>{e.text}</a>;break;}
 case 'card':body=<div className={styles.cardContent}>{src&&<Media src={src} alt={e.alt||e.text} style={{...imageStyle,height:s.imageHeight,flexShrink:0}}/>}{e.tag&&<small style={{fontSize:12,...textCss(s.textParts?.tag)}}>{e.tag}</small>}<strong style={{fontWeight:s.weight}}>{editing||!href?e.text:<a href={href} style={{color:'inherit'}}>{e.text}</a>}</strong><p style={{fontSize:s.cardDescriptionSize??Math.max(8,s.size-2),color:s.cardDescriptionColor||'inherit',fontWeight:400,margin:0,...textCss(s.textParts?.description)}}>{e.description}</p>{e.meta&&<small style={{fontSize:12,...textCss(s.textParts?.meta)}}>{e.meta}</small>}</div>;break;
 case 'video':body=src?(editing?<div className={styles.mediaPlaceholder}>Video · {e.alt||src}</div>:<video controls preload="metadata" src={resolveMediaUrl(src)} style={imageStyle} aria-label={e.alt||'Video'}/>):<div className={styles.mediaPlaceholder}>Video URL required</div>;break;
 case 'stat':body=<div className={styles.stat}><strong style={{fontWeight:s.weight}}>{e.text}</strong><span style={{fontSize:Math.max(12,s.size*.45),fontWeight:400,...textCss(s.textParts?.description)}}>{e.description}</span></div>;break;
 case 'divider':case 'section':case 'box':body=null;break;
 }
 return <div className={styles.elementContent} style={style}>{body}</div>;
}
export function VisualPageRenderer({design}:{design:VisualDesign}){
 const {ref,width}=useAvailableWidth();const d:Device=width<600?'mobile':width<1024?'tablet':'desktop';const base=WIDTHS[d];const scale=width?Math.min(width/base,1):1;const height=pageHeight(design,d);const fill=getPageFill(design,d);
 return <div ref={ref} className={styles.publicWrap} style={{backgroundColor:fill.color}}><div style={{width:base*scale,height:height*scale,position:'relative',margin:'0 auto',maxWidth:'100%'}}><div className={styles.artboard} style={{width:base,height,...fillCss(fill.color,fill.fill,resolveMediaUrl),transform:`scale(${scale})`}}>{design.elements.map(e=>{const r=e.layouts[d];return r.hidden?null:<div key={e.id} data-visual-id={e.id} className={styles.publicElement} style={{left:r.x,top:r.y,width:r.w,height:r.h}}><ElementContent element={e} device={d}/></div>;})}</div></div></div>;
}
export {isVisualDesign};
