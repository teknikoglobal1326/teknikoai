// Sparse semantic retrieval: domain concept aliases + inverse document frequency.
// Entirely local, no neural model, external embeddings, or paid AI calls.
const groups: Record<string, string[]> = {
  weekend: ['weekends','saturday sunday','saturday','sunday','weekend','hafta ant','शनिवार रविवार','शनिवार','रविवार','वीकेंड'],
  batch: ['batches','sessions','batch','बैच','कक्षाएं','कक्षाएँ','classes'],
  payment: ['payments','pay','payment','भुगतान','पेमेंट'],
  installment: ['installments','instalments','instalment','installment','emi','monthly payments','pay in parts','pay in installments','किस्तों','किस्त','किश्त','kiston','kist'],
  refund: ['money back','return my money','refunds','refund','रिफंड','पैसे वापस','paisa wapas'],
  demo: ['trial class','sample class','trial session','demo class','demo session','demonstration','demo','डेमो','trial'],
  certificate: ['certification','completion certificate','certificates','certificate','प्रमाणपत्र','सर्टिफिकेट'],
  placement: ['job assistance','career assistance','career support','job support','placement assistance','placements','placement','प्लेसमेंट'],
  interview: ['mock interviews','mock interview','interview preparation','interviews','interview','इंटरव्यू'],
  recording: ['recorded lectures','class recordings','recorded classes','recordings','recording','रिकॉर्डिंग'],
  scholarship: ['scholarships','financial aid','scholarship','छात्रवृत्ति'],
  attendance: ['attendance','उपस्थिति','हाजिरी'],
  schedule: ['timings','timetable','schedule','time table','समय सारिणी','टाइमिंग'],
  laptop: ['notebook computer','laptops','laptop','लैपटॉप'],
  online: ['remote learning','remote classes','virtual classes','distance learning','online','ऑनलाइन'],
  offline: ['in person','on campus','classroom','offline','ऑफलाइन'],
  programming: ['software development','computer programming','coding','programming','कोडिंग','प्रोग्रामिंग'],
  cybersecurity: ['cyber security','information security','cybersecurity','साइबर सिक्योरिटी'],
  analytics: ['data analysis','data analytics','analytics','डेटा एनालिटिक्स'],
  ai: ['artificial intelligence','आर्टिफिशियल इंटेलिजेंस','एआई','ai'],
  ml: ['machine learning','मशीन लर्निंग','ml'],
  python: ['पायथन','python'],
  syllabus: ['course content','curriculum','what will i learn','syllabus','पाठ्यक्रम','सिलेबस'],
  eligibility: ['entry requirements','prerequisites','qualification','eligibility','योग्यता','पात्रता'],
  admission: ['enrolment','enrollment','admissions','register','registration','admission','प्रवेश','एडमिशन'],
  fee: ['tuition fees','tuition','fees','cost','price','fee','शुल्क','फीस','कीमत'],
};
const stop = new Set('a an the is are am i my me we us our you your it its they them this that these those do does did can could would should will be have has had of in on for with to and or about at by from please tell want know need offer provide available any how much many what which when where get take make use let course courses program programs training learning learn help information details kya hai hain ke ka ki mein mai mujhe batao bataiye chahiye kar sakta sakti hoon hu bhi aur se par hota मुझे क्या है हैं का के की में और पर से बताओ चाहिए'.split(' '));
const phraseList = Object.entries(groups).flatMap(([concept, aliases]) => aliases.map(alias => ({concept,alias}))).sort((a,b)=>b.alias.length-a.alias.length);
const lexical = (s:string) => s.toLowerCase().normalize('NFKC').replace(/<[^>]*>/g,' ').replace(/[^\p{L}\p{M}\p{N}+#]+/gu,' ').trim().replace(/\s+/g,' ');
export function semanticTerms(text:string):string[] {
  let s=' '+lexical(text.slice(0,4000))+' ';
  for(const {concept,alias} of phraseList) {
    // Space-delimited phrase matching also works for Devanagari.
    const needle=' '+lexical(alias)+' ';
    if(s.includes(needle))s=s.split(needle).join(' '+(concept==='installment'&&/^(pay |monthly payments)/.test(alias)?'payment installment':concept)+' ');
  }
  return [...new Set(s.trim().split(' ').filter(t=>t&&!stop.has(t)))].slice(0,80);
}
type Entry={question:string;answer:string;keywords?:string[];language?:string;link?:string;source?:string};
type Vector=Map<string,number>;
const vector=(words:string[],keywords:string[]=[])=>{
  const v:Vector=new Map(words.map(t=>[t,1]));
  for(const t of keywords)v.set(t,Math.max(v.get(t)||0,.85));
  return v;
};
function similarity(a:Vector,b:Vector,idf:Map<string,number>){
  let dot=0,aa=0,bb=0,hits=0;
  for(const [t,w] of a){const weight=idf.get(t)||1.8;aa+=(w*weight)**2;if(b.has(t)){dot+=w*b.get(t)!*weight**2;hits++;}}
  for(const [t,w] of b)bb+=(w*(idf.get(t)||1.8))**2;
  return {similarity:aa&&bb?dot/Math.sqrt(aa*bb):0,hits,coverage:hits/Math.max(a.size,1)};
}
type Index={rows:{entry:Entry;vec:Vector;exact:string}[];idf:Map<string,number>};
const cache=new WeakMap<readonly Entry[],Index>();
function index(entries:readonly Entry[]):Index{
  const saved=cache.get(entries);if(saved)return saved;
  const counts=new Map<string,number>();
  const rows=entries.map(entry=>{
    const vec=vector(semanticTerms(entry.question),(entry.keywords||[]).flatMap(semanticTerms));
    for(const t of vec.keys())counts.set(t,(counts.get(t)||0)+1);
    return {entry,vec,exact:lexical(entry.question)};
  });
  const idf=new Map([...counts].map(([t,n])=>[t,1+Math.log((rows.length+1)/(n+1))]));
  const i={rows,idf};cache.set(entries,i);return i;
}
export type Match<T extends Entry>={entry:T;score:number;method:'exact'|'semantic';matched:string[]};
export function retrieve<T extends Entry>(question:string,entries:readonly T[],language:string):Match<T>|null{
  const {rows,idf}=index(entries),q=lexical(question),tokens=semanticTerms(question), query=vector(tokens);
  if(!q)return null;
  const ranked=rows.map(({entry,vec,exact})=>{
    const same=q===exact;
    const stats=similarity(query,vec,idf);
    // Require two concept matches for fuzzy retrieval; one is too broad.
    const semantic=!same && stats.hits>=2 && stats.coverage>=.65 && stats.similarity>=.55;
    if(!same&&!semantic)return null;
    const score=same?1:stats.similarity*.75+stats.coverage*.25;
    return {entry:entry as T,score,method:same?'exact' as const:'semantic' as const,matched:tokens.filter(t=>vec.has(t)),preference:entry.language===language?0.012:0};
  }).filter((x):x is NonNullable<typeof x>=>!!x).sort((a,b)=>Number(b.method==='exact')-Number(a.method==='exact')||(b.score+b.preference)-(a.score+a.preference));
  const best=ranked[0],second=ranked[1];
  if(!best)return null;
  // Competing non-identical answers with similar relevance are not safe to guess.
  if(second&&best.entry.answer!==second.entry.answer&&best.score+best.preference-second.score-second.preference<.09){
    if(best.method!=='exact'||second.method==='exact')return null;
  }
  return {entry:best.entry,score:Math.round(best.score*100)/100,method:best.method,matched:best.matched};
}
