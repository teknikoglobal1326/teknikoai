'use client';
import { useEffect,useState,type FormEvent } from 'react';
import { BookOpen,MessageSquare,HelpCircle,Settings2,Plus,Pencil,Trash2,CheckCircle2,RefreshCw,FlaskConical } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import AnswerLab from '@/components/chatbot/AnswerLab';
import type { Config,Language } from '@/components/chatbot/types';

type Knowledge={_id:string;question:string;answer:string;keywords:string[];language:Language;link:string;active:boolean};
type Unknown={_id:string;question:string;count:number;resolved:boolean;updatedAt:string};
type Metric={_id:string;count:number;unanswered:number};
type Overview={knowledge:Knowledge[];unanswered:Unknown[];metrics:Metric[];config:Config};
const empty=()=>({question:'',answer:'',keywords:'',language:'en' as Language,link:'',active:true});
export default function ChatbotManagement(){
 const {user,loading:authLoading}=useAuth();
 const permitted=!!user&&['Super Admin','Admin','Manager'].includes(user.role);
 const [data,setData]=useState<Overview|null>(null),[tab,setTab]=useState<'knowledge'|'unanswered'|'settings'|'lab'>('knowledge'),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[search,setSearch]=useState(''),[edit,setEdit]=useState<string|null>(null),[showForm,setShowForm]=useState(false),[form,setForm]=useState(empty),[cfg,setCfg]=useState<Config>({enabled:true,collectUnanswered:true});
 async function load(){setLoading(true);setError('');try{const r=await apiRequest<Overview>('/chatbot/admin/overview');setData(r.data);setCfg(r.data.config);}catch(e){setError((e as Error).message);}finally{setLoading(false);}}
 useEffect(()=>{if(permitted)void load();else if(!authLoading)setLoading(false);},[permitted,authLoading]);
 async function mutate(path:string,method:string,body?:unknown,success='Changes saved.'){if(busy)return false;setBusy(true);setError('');setNotice('');try{await apiRequest('/chatbot/admin/'+path,{method,...(body!==undefined?{body:JSON.stringify(body)}:{})});setNotice(success);await load();return true;}catch(e){setError((e as Error).message);return false;}finally{setBusy(false);}}
 async function save(e:FormEvent){e.preventDefault();const payload={...form,keywords:form.keywords.split(',').map(v=>v.trim()).filter(Boolean)};
  if(await mutate(edit?'knowledge/'+edit:'knowledge',edit?'PUT':'POST',payload,'Knowledge base updated.')){setShowForm(false);setEdit(null);setForm(empty());}}
 function newAnswer(question=''){setEdit(null);setForm({...empty(),question});setShowForm(true);setTab('knowledge');}
 function editAnswer(k:Knowledge){setEdit(k._id);setForm({question:k.question,answer:k.answer,keywords:k.keywords.join(', '),language:k.language,link:k.link,active:k.active});setShowForm(true);}
 const total=data?.metrics.reduce((n,v)=>n+v.count,0)||0;
 const unanswered=data?.metrics.reduce((n,v)=>n+v.unanswered,0)||0;
 const match=(text:string)=>text.toLowerCase().includes(search.toLowerCase());
 return <AdminShell title="Chatbot Management" subtitle="Manage TeknikoAI Assistant’s knowledge and response coverage.">
  {!permitted&&!authLoading?<div className="card p-5 text-red-700">Only administrators and managers can manage the assistant.</div>:<>
  {error&&<div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</div>}{notice&&<div role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-green-700">{notice}</div>}
  <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
    {[{label:'Questions · 30 days',value:total,Icon:MessageSquare},{label:'Answered · 30 days',value:Math.max(0,total-unanswered),Icon:CheckCircle2},{label:'Knowledge entries',value:data?.knowledge.length||0,Icon:BookOpen},{label:'Needs review',value:data?.unanswered.filter(q=>!q.resolved).length||0,Icon:HelpCircle}].map(({label,value,Icon})=><div className="card p-4 sm:p-5" key={label}><Icon className="mb-3 h-5 w-5 text-blue-700"/><div className="text-[12px] text-slate-600">{label}</div><strong className="text-2xl text-[#102f68]">{loading?'—':value}</strong></div>)}
  </div>
  {loading&&!data&&<p className="mt-4 text-slate-500">Loading assistant data…</p>}
  <div className="card mt-6 p-4 sm:p-5">
   <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
    <div className="flex flex-wrap gap-2" role="group" aria-label="Chatbot management tabs">
     {([{key:'knowledge',name:'Knowledge base',Icon:BookOpen},{key:'unanswered',name:'Unanswered questions',Icon:HelpCircle},{key:'lab',name:'Answer Lab',Icon:FlaskConical},{key:'settings',name:'Settings',Icon:Settings2}] as const).map(({key,name,Icon})=><button type="button" key={key} aria-pressed={key===tab} className={key===tab?'btn-primary':'btn-outline'} onClick={()=>{setTab(key);setSearch('');}}><Icon size={16}/>{name}</button>)}
    </div>
    <button type="button" className="btn-outline" disabled={loading||busy} onClick={()=>void load()}><RefreshCw size={16}/> Refresh</button>
   </div>
   {tab==='knowledge'&&<div className="pt-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-[#102f68]">Knowledge base</h2><p className="text-slate-500">Add verified answers and example keywords. Active entries are available to visitors.</p></div><button className="btn-primary" onClick={()=>newAnswer()} type="button"><Plus size={16}/> Add answer</button></div>
    {showForm&&<form onSubmit={save} className="mt-4 space-y-4 rounded-xl border border-blue-100 bg-slate-50 p-4">
     <h3 className="font-bold text-[#102f68]">{edit?'Edit answer':'New knowledge entry'}</h3>
     <label className="block">Question<input className="input-field mt-1" required maxLength={300} value={form.question} onChange={e=>setForm({...form,question:e.target.value})}/></label>
     <label className="block">Verified answer<textarea className="input-field mt-1" rows={5} required maxLength={1500} value={form.answer} onChange={e=>setForm({...form,answer:e.target.value})}/></label>
     <label className="block">Keywords (comma separated)<input className="input-field mt-1" value={form.keywords} maxLength={720} onChange={e=>setForm({...form,keywords:e.target.value})} placeholder="exam, certificate, assessment"/></label>
     <div className="grid gap-3 sm:grid-cols-2"><label>Language<select className="input-field mt-1" value={form.language} onChange={e=>setForm({...form,language:e.target.value as Language})}><option value="en">English</option><option value="hi">Hindi</option><option value="hinglish">Hinglish</option></select></label><label>Optional website link<input className="input-field mt-1" maxLength={250} value={form.link} onChange={e=>setForm({...form,link:e.target.value})} placeholder="/faqs"/></label></div>
     <label className="flex items-center gap-2"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Active</label>
     <div className="flex gap-2"><button className="btn-primary" disabled={busy} type="submit">{busy?'Saving…':'Save answer'}</button><button className="btn-outline" type="button" onClick={()=>setShowForm(false)}>Cancel</button></div>
    </form>}
    <input className="input-field my-4 max-w-sm" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search knowledge base" aria-label="Search knowledge base"/>
    <div className="overflow-x-auto"><table className="w-full text-left text-[14px]"><thead className="bg-slate-50 text-[#102f68]"><tr><th className="p-3">Question / answer</th><th className="p-3">Language</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead><tbody className="divide-y">{data?.knowledge.filter(k=>match(k.question+' '+k.answer)).map(k=><tr key={k._id}><td className="p-3"><strong>{k.question}</strong><p className="mt-1 line-clamp-2 break-words text-slate-600">{k.answer}</p></td><td className="p-3">{k.language}</td><td className="p-3"><span className={k.active?'text-green-700':'text-slate-500'}>{k.active?'Active':'Inactive'}</span></td><td className="p-3"><div className="flex gap-2"><button type="button" title="Edit" aria-label={'Edit '+k.question} onClick={()=>editAnswer(k)}><Pencil size={17}/></button><button type="button" className="text-red-700" title="Delete" disabled={busy} onClick={()=>{if(confirm('Delete this knowledge entry?'))void mutate('knowledge/'+k._id,'DELETE',undefined,'Answer deleted.');}}><Trash2 size={17}/></button></div></td></tr>)}</tbody></table>{!data?.knowledge.length&&!loading&&<p className="p-4 text-slate-500">No custom answers yet. The assistant already uses published course and FAQ data.</p>}</div>
   </div>}
   {tab==='unanswered'&&<div className="pt-5"><h2 className="font-bold text-[#102f68]">Unanswered questions</h2><p className="text-slate-500">Only questions shared voluntarily by visitors are listed. Review them before adding answers. Entries expire after 90 days of inactivity.</p><input className="input-field my-4 max-w-sm" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search questions"/><div className="divide-y">{data?.unanswered.filter(q=>match(q.question)).map(q=><div className="flex flex-wrap items-center justify-between gap-3 py-4" key={q._id}><div className="max-w-xl break-words"><strong>{q.question}</strong><div className="text-[12px] text-slate-500">{q.count} requests · {q.resolved?'Reviewed':'Needs review'}</div></div><div className="flex flex-wrap gap-2"><button className="btn-primary" type="button" onClick={()=>newAnswer(q.question)}>Draft answer</button><button className="btn-outline" type="button" disabled={busy} onClick={()=>void mutate('unanswered/'+q._id,'PUT',{resolved:!q.resolved})}>{q.resolved?'Reopen':'Mark reviewed'}</button><button type="button" className="text-red-700" disabled={busy} onClick={()=>{if(confirm('Delete this question?'))void mutate('unanswered/'+q._id,'DELETE');}} aria-label="Delete question"><Trash2 size={17}/></button></div></div>)}{!data?.unanswered.length&&!loading&&<p className="py-5 text-slate-500">No shared unanswered questions yet.</p>}</div></div>}
   {tab==='lab'&&<AnswerLab/>}
   {tab==='settings'&&<div className="space-y-4 pt-5"><h2 className="font-bold text-[#102f68]">Assistant controls</h2><label className="flex items-center gap-3 rounded-lg border p-4"><input type="checkbox" checked={cfg.enabled} onChange={e=>setCfg({...cfg,enabled:e.target.checked})}/><span><strong>Enable website assistant</strong><span className="block text-slate-500">Shows the assistant on public pages.</span></span></label><label className="flex gap-3 rounded-lg border p-4"><input type="checkbox" checked={cfg.collectUnanswered} onChange={e=>setCfg({...cfg,collectUnanswered:e.target.checked})}/><span><strong>Allow optional unanswered question sharing</strong><span className="block text-slate-500">Visitors must consent. Full conversation logs are not saved on the server.</span></span></label><button className="btn-primary" disabled={busy||!data} onClick={()=>void mutate('config','PUT',cfg)} type="button">Save settings</button><h3 className="mt-5 font-semibold text-[#102f68]">Top question types · Last 30 days</h3>{data?.metrics.map(m=><div key={m._id} className="flex justify-between border-b py-2"><span>{m._id.replace(/_/g,' ')}</span><strong>{m.count}</strong></div>)}</div>}
  </div></>}
 </AdminShell>;
}
