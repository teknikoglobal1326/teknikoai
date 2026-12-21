'use client';
import { useRef,useState,type FormEvent } from 'react';
import { FlaskConical,RotateCcw,Send,ExternalLink,BookOpen } from 'lucide-react';
import { apiRequest } from '@/services/api';
import type { ChatContext,Reply } from './types';

type DiagnosticReply=Reply & {diagnostics:{engineVersion:string;processingMs:number;courseCount:number;knowledgeCount:number;catalogAvailable:boolean}};
type Exchange={question:string;response:DiagnosticReply};
const examples=['Explore AI courses','Recommend a course','Courses under ₹10,000','Python fees and duration','Can I pay in installments?','कोर्स देखें'];
export default function AnswerLab(){
 const [question,setQuestion]=useState(''),[turns,setTurns]=useState<Exchange[]>([]),[context,setContext]=useState<ChatContext>({}),[pending,setPending]=useState(false),[error,setError]=useState('');
 const lock=useRef(false);
 async function ask(value:string){
  const q=value.trim();if(!q||q.length>500||lock.current)return;
  lock.current=true;setPending(true);setError('');
  const controller=new AbortController();const timer=window.setTimeout(()=>controller.abort(),55000);
  try{
   const r=await apiRequest<DiagnosticReply>('/chatbot/admin/preview',{method:'POST',body:JSON.stringify({message:q,context}),signal:controller.signal});
   setTurns(old=>[...old,{question:q,response:r.data}].slice(-12));setContext(r.data.context);setQuestion('');
  }catch(e){setError(e instanceof Error?e.message:'Preview unavailable');}
  finally{window.clearTimeout(timer);lock.current=false;setPending(false);}
 }
 function submit(e:FormEvent){e.preventDefault();void ask(question);}
 const latest=turns.at(-1)?.response;
 return <div className="pt-5">
   <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
     <div><h2 className="font-bold text-[#102f68] flex items-center gap-2"><FlaskConical size={19}/> Answer Lab</h2><p className="text-slate-500">Test the live knowledge engine without saving visitor questions or analytics.</p></div>
     <button type="button" className="btn-outline" disabled={pending} onClick={()=>{setTurns([]);setContext({});setQuestion('');setError('');}}><RotateCcw size={16}/> Reset conversation</button>
   </div>
   <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
    <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
      <div className="space-y-4 p-4 max-h-[520px] min-h-[280px] overflow-y-auto" role="log" aria-live="polite">
       {!turns.length&&<div className="py-10 text-center text-slate-500"><BookOpen className="mx-auto mb-3 text-blue-700" size={30}/><p>Ask a question to inspect the response.</p></div>}
       {turns.map((t,i)=><div key={i} className="space-y-2">
         <div className="flex justify-end"><div className="max-w-[90%] rounded-xl bg-[#174779] text-white px-4 py-3 break-words">{t.question}</div></div>
         <div className="rounded-xl border bg-white p-4 text-slate-800">
           <p className="whitespace-pre-wrap break-words">{t.response.text}</p>
           {t.response.source&&<p className="mt-2 text-xs text-slate-500">Source: {t.response.source.label}</p>}
           {t.response.cards.length>0&&<div className="grid sm:grid-cols-2 gap-2 mt-3">{t.response.cards.map(c=><a key={c.slug} href={'/courses/'+encodeURIComponent(c.slug)} target="_blank" rel="noreferrer" className="rounded-lg border p-3 hover:border-blue-500"><strong className="block text-[#102f68]">{c.name}</strong><span className="text-xs text-slate-500">{[c.duration,c.mode,c.level,typeof c.fee==='number'?'₹'+c.fee.toLocaleString('en-IN'):''].filter(Boolean).join(' · ')}</span></a>)}</div>}
           <div className="mt-2 flex flex-wrap gap-2">{t.response.links.filter(l=>/^\/(?!\/)[a-zA-Z0-9/%_-]+$/.test(l.href)||/^https:\/\/wa\.me\/\d{10,15}$/.test(l.href)).map((l,j)=><a key={j} href={l.href} target="_blank" rel="noreferrer" className="text-blue-700 inline-flex gap-1 items-center text-xs">{l.label}<ExternalLink size={12}/></a>)}</div>
           {i===turns.length-1&&t.response.suggestions.length>0&&<div className="flex flex-wrap gap-2 mt-3">{t.response.suggestions.slice(0,5).map((s,j)=><button key={j} disabled={pending} className="btn-outline" type="button" onClick={()=>void ask(s)}>{s}</button>)}</div>}
         </div>
       </div>)}
       {pending&&<p className="text-slate-500">Checking knowledge…</p>}
       {error&&<div role="alert" className="text-red-700">{error}</div>}
      </div>
      <form onSubmit={submit} className="flex gap-2 bg-white border-t p-3">
       <input className="input-field flex-1 min-w-0" value={question} onChange={e=>setQuestion(e.target.value)} maxLength={500} placeholder="Enter a test question" aria-label="Test question"/>
       <button type="submit" className="btn-primary" disabled={pending||!question.trim()}><Send size={16}/> Test</button>
      </form>
      <div className="flex flex-wrap gap-2 bg-white p-3 pt-0">{examples.map(example=><button key={example} type="button" className="btn-outline" disabled={pending} onClick={()=>void ask(example)}>{example}</button>)}</div>
    </div>
    <aside className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="font-bold text-[#102f68]">Response diagnostics</h3>
      {!latest?<p className="text-slate-500 mt-3">Run a test to see the detected intent and knowledge source.</p>:<dl className="text-sm mt-3 space-y-3">
       {[
        ['Engine',latest.diagnostics?.engineVersion||'3.1'],
        ['Result',latest.unanswered?'Needs review':'Responded'],
        ['Response engine','TeknikoAI knowledge engine'],
        ['Response status',latest.generation?.reason?.replace(/_/g,' ')||'—'],
        ['Intent',latest.intent.replace(/_/g,' ')],
        ['Source',latest.source?.label||'Built-in response'],
        ['Retrieval',latest.source?.method||'Intent routing'],
        ['Similarity',typeof latest.source?.score==='number'?Math.round(latest.source.score*100)+'% (ranking score)':'—'],
        ['Matched concepts',latest.source?.matched?.join(', ')||'—'],
        ['Engine time',typeof latest.diagnostics?.processingMs==='number'?latest.diagnostics.processingMs+' ms':'—'],
        ['Published courses',latest.diagnostics?.catalogAvailable?latest.diagnostics.courseCount:'Unavailable'],
        ['Knowledge entries',latest.diagnostics?.knowledgeCount??'—'],
        ['Language',latest.context.language||'en'],
        ['Conversation state',latest.context.pending||'None'],
       ].map(([label,value])=><div key={label as string} className="flex justify-between gap-2 border-b pb-2"><dt className="text-slate-500 shrink-0">{label}</dt><dd className="text-right font-medium break-words min-w-0">{value}</dd></div>)}
      </dl>}
      <p className="text-xs text-slate-500 mt-4">Similarity measures retrieval relevance, not factual accuracy. Confirm sensitive or time-dependent information before publishing answers.</p>
    </aside>
   </div>
 </div>;
}
