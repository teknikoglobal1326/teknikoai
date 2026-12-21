'use client';
import { useEffect,useLayoutEffect,useRef,useState,type FormEvent } from 'react';
import { usePathname } from 'next/navigation';
import { createPortal } from 'react-dom';
import { ArrowDownRight,ArrowRight,BookOpen,Bot,ChevronDown,Clock3,RotateCcw,SendHorizonal,X } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { apiRequest } from '@/services/api';
import type { ChatContext,ChatMessage,Config,Reply,Language } from './types';
import styles from './Chatbot.module.css';

const KEY='teknikoai-assistant-session-v1';
const greeting:ChatMessage={id:'welcome',role:'assistant',text:'Hi! I’m your TeknikoAI Assistant. I can help you explore courses, understand fees and training options, or get started with admissions.',suggestions:['Explore courses','Recommend a course','Admission','Contact details','Courses under ₹10,000']};
const words={
 en:{source:'Source',catalogue:'Published course catalogue',placeholder:'Ask about courses…',privacy:'Automated answers may be limited. Avoid sharing personal details.',consent:'Share unanswered questions to improve the assistant (optional)',support:'Course & admission support',contact:'Contact us'},
 hi:{source:'स्रोत',catalogue:'प्रकाशित कोर्स सूची',placeholder:'कोर्स के बारे में पूछें…',privacy:'AI के जवाब सीमित हो सकते हैं। व्यक्तिगत जानकारी साझा न करें।',consent:'सहायक को बेहतर बनाने के लिए अनुत्तरित प्रश्न साझा करें (वैकल्पिक)',support:'कोर्स और प्रवेश सहायता',contact:'संपर्क करें'},
 hinglish:{source:'Source',catalogue:'Published course list',placeholder:'Courses ke baare mein poochhein…',privacy:'AI ke jawab limited ho sakte hain. Personal details share na karein.',consent:'Unanswered questions share karke assistant ko behtar banayein (optional)',support:'Course aur admission help',contact:'Humse baat karein'},
} satisfies Record<Language,Record<string,string>>;
const id=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
const validHref=(url:string)=>/^\/(?!\/)[a-zA-Z0-9/%_-]+$/.test(url)||/^https:\/\/wa\.me\/\d{10,15}$/.test(url);

// One branded mascot asset is reused in the launcher, header and conversation.
function Mascot({priority=false}:{priority?:boolean}){
 const [failed,setFailed]=useState(false);
 if(failed)return <Bot className={styles.mascotFallback} aria-hidden="true" strokeWidth={1.7}/>;
 return <Image onError={()=>setFailed(true)} className={styles.mascot} src="/brand/teknikoai-assistant.webp" alt="" aria-hidden="true" width={256} height={256} priority={priority} unoptimized draggable={false}/>;
}

function Widget(){
 const [config,setConfig]=useState<Config|null>(null);
 const [nearMascot,setNearMascot]=useState(false);
 const [open,setOpen]=useState(false),[messages,setMessages]=useState<ChatMessage[]>([greeting]),[context,setContext]=useState<ChatContext>({}),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[ready,setReady]=useState(false),[share,setShare]=useState(false),[error,setError]=useState('');
 const viewportLayer=useRef<HTMLDivElement>(null);
 const log=useRef<HTMLDivElement>(null),latestMessage=useRef<HTMLDivElement>(null),input=useRef<HTMLTextAreaElement>(null),launcher=useRef<HTMLButtonElement>(null),lock=useRef(false),request=useRef<AbortController|null>(null);
 // Anchor to the visible viewport, not the layout viewport or document height.
 // Mobile browser chrome, pinch zoom and keyboards change visualViewport independently.
 // Write only CSS variables (no React render on scroll); update before the first paint.
 useLayoutEffect(()=>{
  const layer=viewportLayer.current;
  if(!config?.enabled||!layer)return;
  const vv=window.visualViewport;
  let frame=0;
  const sync=()=>{
   frame=0;
   const width=vv&&vv.width>0?vv.width:window.innerWidth;
   const height=vv&&vv.height>0?vv.height:window.innerHeight;
   layer.style.setProperty('--chat-vv-left',`${vv?.offsetLeft||0}px`);
   layer.style.setProperty('--chat-vv-top',`${vv?.offsetTop||0}px`);
   layer.style.setProperty('--chat-vv-width',`${width}px`);
   layer.style.setProperty('--chat-vv-height',`${height}px`);
   layer.dataset.compactViewport=String(height<480);
   layer.dataset.shortViewport=String(height<350);
  };
  const schedule=()=>{if(!frame)frame=window.requestAnimationFrame(sync);};
  sync();
  vv?.addEventListener('resize',schedule,{passive:true});
  vv?.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('orientationchange',schedule);
  window.addEventListener('pageshow',schedule);
  return ()=>{
   if(frame)window.cancelAnimationFrame(frame);
   vv?.removeEventListener('resize',schedule);
   vv?.removeEventListener('scroll',schedule);
   window.removeEventListener('resize',schedule);
   window.removeEventListener('scroll',schedule);
   window.removeEventListener('orientationchange',schedule);
   window.removeEventListener('pageshow',schedule);
  };
 },[config?.enabled]);
 // Retry transient mobile connection failures, without overriding admin-disabled status.
 useEffect(()=>{
  let active=true,pending=false,confirmed=false,attempts=0,retryTimer:number|undefined;
  let statusRequest:AbortController|null=null,statusTimeout:number|undefined;
  const check=async()=>{
   if(!active||pending||confirmed)return;
   pending=true;
   const controller=new AbortController();statusRequest=controller;
   statusTimeout=window.setTimeout(()=>controller.abort(),7000);
   try{
    const r=await apiRequest<Config>('/chatbot/status',{skipAuth:true,signal:controller.signal});
    if(typeof r.data?.enabled!=='boolean')throw new Error('Invalid chatbot status');
    if(active){confirmed=true;setConfig(r.data);}
   }catch{
    if(active&&attempts<2){attempts++;retryTimer=window.setTimeout(()=>void check(),attempts*1500);}
   }finally{
    if(statusTimeout!==undefined)window.clearTimeout(statusTimeout);
    pending=false;
   }
  };
  const reconnect=()=>{if(!confirmed){attempts=0;if(retryTimer!==undefined)window.clearTimeout(retryTimer);void check();}};
  void check();
  window.addEventListener('online',reconnect);
  window.addEventListener('focus',reconnect);
  return ()=>{
   active=false;statusRequest?.abort();request.current?.abort();
   if(retryTimer!==undefined)window.clearTimeout(retryTimer);
   if(statusTimeout!==undefined)window.clearTimeout(statusTimeout);
   window.removeEventListener('online',reconnect);
   window.removeEventListener('focus',reconnect);
  };
 },[]);
 useEffect(()=>{try{const raw=sessionStorage.getItem(KEY);if(raw){const saved=JSON.parse(raw);if(Array.isArray(saved.messages)&&saved.messages.length&&saved.messages.every((m:ChatMessage)=>typeof m.text==='string'&&['assistant','user'].includes(m.role)))setMessages(saved.messages.slice(-40));if(saved.context&&typeof saved.context==='object')setContext(saved.context);}}catch{}finally{setReady(true);}},[]);
 useEffect(()=>{if(ready)try{sessionStorage.setItem(KEY,JSON.stringify({messages:messages.slice(-40),context}));}catch{}},[messages,context,ready]);
 useEffect(()=>{
  const area=log.current,row=latestMessage.current;
  if(!open||!area)return;
  // A long course list should start at the assistant's answer, not hide it above the scroll area.
  const start=row?area.scrollTop+row.getBoundingClientRect().top-area.getBoundingClientRect().top-12:area.scrollHeight;
  area.scrollTo({top:!busy&&row&&row.offsetHeight>area.clientHeight-20?start:area.scrollHeight,behavior:'auto'});
 },[open,messages,busy]);
 useEffect(()=>{if(open&&window.matchMedia('(pointer: fine)').matches)input.current?.focus({preventScroll:true});},[open]);
 // Greet when a mouse is within 100px of the launcher. Hysteresis prevents
 // flickering at the boundary, and there is no global tracking while chat is open.
 useEffect(()=>{
  if(!config?.enabled||open)return;
  let frame=0,near=false,x=0,y=0;
  const setNear=(value:boolean)=>{if(near!==value){near=value;setNearMascot(value);}};
  const check=()=>{
   frame=0;
   const box=launcher.current?.getBoundingClientRect();
   if(!box)return;
   const dx=Math.max(box.left-x,0,x-box.right);
   const dy=Math.max(box.top-y,0,y-box.bottom);
   setNear(Math.hypot(dx,dy)<=(near?140:100));
  };
  const move=(e:PointerEvent)=>{
   if(e.pointerType!=='mouse'){setNear(false);return;}
   x=e.clientX;y=e.clientY;
   if(!frame)frame=requestAnimationFrame(check);
  };
  const leave=()=>{if(frame)cancelAnimationFrame(frame);frame=0;setNear(false);};
  const out=(e:PointerEvent)=>{if(e.relatedTarget===null)leave();};
  window.addEventListener('pointermove',move,{passive:true});
  window.addEventListener('pointerout',out,{passive:true});
  window.addEventListener('blur',leave);
  return ()=>{
   if(frame)cancelAnimationFrame(frame);
   window.removeEventListener('pointermove',move);
   window.removeEventListener('pointerout',out);
   window.removeEventListener('blur',leave);
  };
 },[config?.enabled,open]);

 const close=()=>{setOpen(false);requestAnimationFrame(()=>launcher.current?.focus({preventScroll:true}));};
 const clear=()=>{request.current?.abort();request.current=null;lock.current=false;setBusy(false);setMessages([greeting]);setContext({});setError('');setMessage('');setShare(false);try{sessionStorage.removeItem(KEY);}catch{}input.current?.focus();};
 async function send(value:string){
  const text=value.trim();if(!text||lock.current||text.length>500)return;
  lock.current=true;setBusy(true);setError('');setMessage('');setMessages(old=>[...old,{id:id(),role:'user',text}].slice(-40) as ChatMessage[]);
  const abort=new AbortController();request.current=abort;
  const timer=window.setTimeout(()=>abort.abort(),55000);
  try{
   const result=await apiRequest<Reply>('/chatbot/chat',{skipAuth:true,method:'POST',signal:abort.signal,body:JSON.stringify({message:text,context,shareUnanswered:share&&config?.collectUnanswered===true})});
   if(request.current!==abort)return;
   const nextContext=result.data.context||{};
   setContext(nextContext);
   setMessages(old=>[...old,{id:id(),role:'assistant',text:result.data.text,language:nextContext.language,cards:result.data.cards||[],links:result.data.links||[],suggestions:result.data.suggestions||[],source:result.data.source,generation:result.data.generation}].slice(-40) as ChatMessage[]);
  }catch(err){if(request.current===abort){setError(abort.signal.aborted?'The request timed out. Please try again.':(err as Error).message||'The assistant is temporarily unavailable.');setMessage(text);}}
  finally{window.clearTimeout(timer);if(request.current===abort){request.current=null;lock.current=false;setBusy(false);}}
 }
 function submit(e:FormEvent){e.preventDefault();void send(message);}
 if(!config?.enabled)return null;
 const language:Language=context.language==='hi'||context.language==='hinglish'?context.language:'en';
 const ui=words[language];
 // Mount directly under the body so page stacking/overflow cannot clip the launcher.
 return createPortal(<div ref={viewportLayer} data-chat-viewport="" data-chatbot-version="mobile-anchor-v4" data-open={open} className={styles.root} onKeyDown={e=>{if(e.key==='Escape'&&open){e.stopPropagation();close();}}}>
  {open&&<section id="teknikoai-chat-panel" className={styles.panel} aria-label="TeknikoAI Assistant" role="region">
    <div className={styles.header}>
      <div className={styles.mark}><Mascot/><i aria-hidden="true"/></div>
      <div className={styles.heading}><strong>TeknikoAI Assistant</strong><span>{ui.support}</span></div>
      <button type="button" className={styles.icon} onClick={clear} title="Clear conversation" aria-label="Clear conversation"><RotateCcw size={17}/></button>
      <button type="button" className={styles.icon} onClick={close} aria-label="Close chat"><X size={21}/></button>
    </div>
    <div className={styles.log} ref={log} role="log" aria-live="polite" aria-relevant="additions text">
     {messages.map(m=>{const locale=words[m.language==='hi'||m.language==='hinglish'?m.language:'en'];return <div key={m.id} ref={m.id===messages.at(-1)?.id?latestMessage:undefined} className={m.role==='user'?styles.userRow:styles.assistantRow}>
       {m.role==='assistant'&&<span className={styles.miniMark}><Mascot/></span>}
       <div className={styles.messageStack}>
        <div className={m.role==='user'?styles.userBubble:styles.bubble}>{m.text}</div>
        {!!m.cards?.length&&<div className={styles.cards}>{m.cards.map(c=><Link key={c.slug} href={'/courses/'+encodeURIComponent(c.slug)} className={styles.card}>
          <div className={styles.cardIcon}><BookOpen size={17} aria-hidden="true"/></div><div className={styles.cardInfo}><strong>{c.name}</strong>{(c.level||c.mode)&&<span>{[c.level,c.mode].filter(Boolean).join(' · ')}</span>}<div className={styles.cardMeta}>{c.duration&&<span className={styles.duration}><Clock3 size={12} aria-hidden="true"/>{c.duration}</span>}{typeof c.fee==='number'&&<b>{'₹'+c.fee.toLocaleString('en-IN')}</b>}</div></div><ArrowRight className={styles.cardArrow} size={16} aria-hidden="true"/>
        </Link>)}</div>}
        {m.source&&<p className={styles.source}>{locale.source}: {m.source.label==='Published course catalogue'?locale.catalogue:m.source.label}</p>}
        {!!m.links?.length&&<div className={styles.links}>{m.links.filter(l=>validHref(l.href)).map((l,i)=><a key={i} href={l.href} className={styles.link} {...(l.href.startsWith('https:')?{target:'_blank',rel:'noopener noreferrer'}:{})}>{l.label}<ArrowDownRight size={13}/></a>)}</div>}
        {m.id===messages.at(-1)?.id&&!!m.suggestions?.length&&!busy&&<div className={styles.chips}>{m.suggestions.slice(0,5).map((s,i)=><button key={i} type="button" onClick={()=>void send(s)}>{s}<ArrowRight size={12} aria-hidden="true"/></button>)}</div>}
       </div>
     </div>})}
     {busy&&<div className={styles.assistantRow}><span className={styles.miniMark}><Mascot/></span><div className={styles.typing} aria-label="Assistant is typing"><i/><i/><i/></div></div>}
     {error&&<p className={styles.error} role="alert">{error} <Link href="/contact">{ui.contact}</Link></p>}
    </div>
    <div className={styles.bottom}>
     {config.collectUnanswered&&<label className={styles.consent}><input type="checkbox" checked={share} onChange={e=>setShare(e.target.checked)}/> {ui.consent}</label>}
     <form className={styles.compose} onSubmit={submit}>
      <textarea ref={input} value={message} onChange={e=>setMessage(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void send(message);}}} placeholder={ui.placeholder} aria-label="Your message" rows={1} maxLength={500}/>
      <button type="submit" disabled={busy||!message.trim()} className={styles.send} aria-label="Send message"><SendHorizonal size={19} aria-hidden="true"/></button>
     </form>
     <p className={styles.privacy}>{ui.privacy}</p>
    </div>
  </section>}
  <button ref={launcher} type="button" className={styles.launcher} data-open={open} data-greeting={!open&&nearMascot} aria-expanded={open} aria-controls={open?'teknikoai-chat-panel':undefined} title={open?'Minimize assistant':undefined} aria-label={open?'Minimize assistant':'Open TeknikoAI Assistant'} onClick={()=>{setNearMascot(false);open?close():setOpen(true);}}>
    {open?<ChevronDown size={30} strokeWidth={1.7} aria-hidden="true"/>:<>
      <span className={styles.greetingBubble} aria-hidden="true">May I help you?</span>
      <Image className={styles.waveArm} src="/brand/teknikoai-assistant-wave.webp" width={192} height={192} alt="" aria-hidden="true" unoptimized draggable={false}/>
      <Mascot priority/><span className={styles.launcherDot} aria-hidden="true"/>
    </>}
  </button>
 </div>,document.body);
}
export default function Chatbot(){
 const pathname=usePathname()||'';
 if(/^\/(admin|india|student|cms-editor)(\/|$)/.test(pathname))return null;
 return <Widget/>;
}
