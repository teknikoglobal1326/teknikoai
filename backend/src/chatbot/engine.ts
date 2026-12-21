import { retrieve, semanticTerms } from './retrieval';
// Deterministic, locally owned language engine. No AI provider or external model.
export type Language = 'en' | 'hi' | 'hinglish';
export type Course = {name:string;slug:string;category?:{name?:string}|null;shortDescription?:string;fullDescription?:string;duration?:string;fees?:number;discountedFees?:number;level?:string;mode?:string;eligibility?:string;certificationInfo?:string;syllabus?:string[];learningOutcomes?:string[];modules?:{title:string;topics?:string[]}[];isFeatured?:boolean};
export type Knowledge = {question:string;answer:string;keywords?:string[];language?:Language;link?:string;source?:string};
export type Contact = {siteName?:string;phone?:string;email?:string;whatsapp?:string;address?:string;openingHours?:string};
export type Context = {courseSlug?:string;interest?:string;level?:string;pending?:'course'|'recommendation';topic?:'fee'|'duration'|'eligibility'|'syllabus'|'certificate'|'mode'|'details';language?:Language;candidateSlugs?:string[];budget?:number;mode?:'Online'|'Offline'|'Hybrid'};
export type Link = {label:string;href:string};
export type Card = {name:string;slug:string;duration?:string;fee?:number;level?:string;mode?:string;description?:string};
export type Reply = {text:string;intent:string;context:Context;cards:Card[];links:Link[];suggestions:string[];unanswered:boolean;source?:{label:string;method:'exact'|'semantic'|'catalog'|'settings';score?:number;matched?:string[]}};
type Data = {courses:Course[];knowledge:Knowledge[];contact:Contact|null;catalogAvailable:boolean};
const STOP=new Set('a an the i me my you your we our is are am was were will would can could should do does did of for from in on at and or to with about tell please want know information info course courses program programs training learn learning what which how much many any this that it its all show explore browse available information details interested interest suggest recommendation recommend best need fees fee price cost duration time long eligibility eligible syllabus curriculum certificate certification mode online offline hybrid class classes details beginner advanced intermediate start starting fresher new hindi english hinglish hai hain kya ka ki ke kitna kitni kitne batao bata mujhe chahiye mein me mai main karna kaunsa konsa kar sakta sakti hoon hu hoga hote aur se par bhi hota hai मुझे क्या कितना कितनी कौन कौनसा कोर्स फीस शुल्क कैसे है हैं का की के में और बताओ चाहिए करना देखें देखना सुझाएँ सुझाओ अवधि योग्यता पात्रता पाठ्यक्रम प्रमाणपत्र प्रशिक्षण dekhein dekho dikhaye karo karein iski iska uski bataiye batayein mahine din merko mereko mujko mujko mujheko mujhko mere liye mujheko tum aap apko ap mujhe mereko mujko krdo kardo karo kro kero kar do kr karein please plz pls btao batado btado bataiye bole bata dena de do lena lu loon sahi rahega rahegi acha achha accha acche thoda koi mein me mera meri mere hey bro bhai ji recommend recommended recommending recommends recommendations suggestion suggestions muje mujhey mujko dikhao dikhaao dikha dikhado dikhaado dikhana sabse sasta sasti saste sastey kam keemat daam cheapest lowest inexpensive affordable cheap priced price sabse tak rs rupees रुपये रुपए कम daam kaunse konse है दिखाओ सस्ता सस्ती सस्ते सबसे दिखाओ दिखाइए दिखाएं दिखाएँ मुझे'.split(' '));
const aliases:Record<string,string>={'artificial intelligence':'ai','machine learning':'ml','full stack':'fullstack','full-stack':'fullstack','cyber security':'cybersecurity','data analysis':'analytics','data science':'datascience','web development':'web','एआई':'ai','आर्टिफिशियल इंटेलिजेंस':'ai','पायथन':'python','कोडिंग':'coding','प्रोग्रामिंग':'programming','साइबर सिक्योरिटी':'cybersecurity','डेटा साइंस':'datascience','डेटा एनालिटिक्स':'analytics','एक्सेल':'excel','मशीन लर्निंग':'ml','वेब डेवलपमेंट':'web'};
export function normalize(text:string){let t=text.toLowerCase().normalize('NFKC');for(const [a,b] of Object.entries(aliases))t=t.split(a).join(b);return t.replace(/[^\p{L}\p{M}\p{N}+#]+/gu,' ').trim().replace(/\s+/g,' ');}
const terms=(t:string)=>[...new Set(normalize(t).split(' ').filter(t=>t&&!STOP.has(t)))];
const has=(s:string,r:RegExp)=>r.test(s);
function distance(a:string,b:string){const d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let prev=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const old=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=old;}}return d[b.length];}
// Correct intent words before catalogue matching; never rewrite arbitrary course titles.
function normalizeQuery(message:string){
 const normalized=normalize(message);
 const courseContext=/\b(course|courses|program|programs|training|kaunsa|konsa|kaunse|konse)\b|कोर्स/.test(normalized);
 const variants=new Set(['recoemdt','recoemd','recomend','reccomend','reccommend','recommed','recommnd','recomended','recommendation','recommendations','recommended','recommending','recommends','recommand','recom','rekamend']);
 return normalized.split(' ').map(t=>{
  if(variants.has(t))return 'recommend';
  if(courseContext&&/^[a-z]{6,11}$/.test(t)&&t.startsWith('rec')&&distance(t,'recommend')<=2)return 'recommend';
  if(['sugest','sugggest','suggesst','suggestion','suggestions'].includes(t))return 'suggest';
  if(['btao','btado','batado'].includes(t))return 'batao';
  if(['muje','mujhey','mujheko'].includes(t))return 'mujhe';
  if(['dikhaao','dikhado','dikhaado'].includes(t))return 'dikhao';
  if(['sastey','sasti','saste'].includes(t))return 'sasta';
  return t;
 }).join(' ');
}
const equivalent=(a:string,b:string)=>a===b||(a.length>=4&&b.length>=4&&a.length<=24&&b.length<=24&&Math.abs(a.length-b.length)<=1&&distance(a,b)<=1);
const overlap=(q:string[],d:string[])=>q.reduce((n,t)=>n+(d.some(x=>equivalent(t,x))?1:0),0);
type IndexedCourse={c:Course;name:string;title:string[];category:string[];desc:string[];concepts:string[]};
const courseIndex=new WeakMap<Course[],IndexedCourse[]>();
function getCourseIndex(courses:Course[]):IndexedCourse[]{
 const saved=courseIndex.get(courses);if(saved)return saved;
 const index=courses.map(c=>({c,name:normalize(c.name),title:terms(c.name),category:terms(c.category?.name||''),desc:terms((c.shortDescription||'')+' '+(c.syllabus||[]).join(' ')).slice(0,130),concepts:semanticTerms(c.name+' '+(c.category?.name||''))}));
 courseIndex.set(courses,index);return index;
}
function rankCourses(q:string, courses:Course[]){
 const k=terms(q);if(!k.length)return [];
 const concepts=semanticTerms(q);
 const nq=normalize(q);
 return getCourseIndex(courses).map(({c,name,title,category,desc,concepts:courseConcepts})=>{
  const titleHits=overlap(k,title),categoryHits=overlap(k,category),descHits=overlap(k,desc);
  const conceptHits=concepts.filter(t=>courseConcepts.includes(t)).length;
  const exact=name.length>=3&&(' '+nq+' ').includes(' '+name+' ');
  return {c,score:exact?100+title.length:titleHits*5+categoryHits*3+descHits+conceptHits*1.5, titleHits,exact};
 }).filter(x=>x.score>=3).sort((a,b)=>b.score-a.score || a.c.name.localeCompare(b.c.name));
}
// Classify the actual visitor utterance, not the rewritten search query.
export function languageOf(input:string,previous?:Language):Language {
 const q=input.toLowerCase().normalize('NFKC').trim();
 if(/\b(?:answer|reply|respond|speak|explain) in english\b|\benglish mein (?:batao|bolo|samjhao)\b|अंग्रेजी में बताओ/.test(q))return 'en';
 if(/\b(?:answer|reply|respond|speak|explain) in hinglish\b|\bhinglish (?:mein|me|mai)\b/.test(q))return 'hinglish';
 if(/\b(?:answer|reply|respond|speak|explain) in hindi\b|\bhindi (?:mein|me|mai)\b/.test(q))return 'hi';
 if(/\p{Script=Devanagari}/u.test(q))return 'hi';
 if(/\b(hai|hain|kya|kaise|kaisa|kitna|kitni|kitne|batao|mujhe|muje|mujhey|chahiye|karna|kaunsa|konsa|hoon|hoga|mera|meri|aap|bhai|namaste|merko|mereko|mujko|mujhko|mujheko|kero|kro|krdo|kardo|karo|btao|btado|batado|hu|lena|rahega|konse|kaunse|liye|sabse|sasta|sasti|saste|sastey|mehnga|mehengi|dikhao|dikhaao|dikhado|dikhaado|dikha|dikhana|samjhao|samjha|padhna|padhai|seekhna|sikhna|kam|daam|paisa|accha|achha|acche|wala|wali|wale|karu|karun|hota|hoti|wale|mein|theek|thik|aur|abhi)\b/.test(q))return 'hinglish';
 // Clear English sentences switch back; short language-neutral follow-ups (AI, Python, fees, beginner)
 // retain the user's existing conversational language.
 if(/\b(?:what|which|where|when|why|how|please|show|could you|can you|would you|do you|i want|i need|i am|show me|tell me|give me|explain|find me|is there|are there)\b/.test(q))return 'en';
 return previous||'en';
}
const fee=(c:Course)=>typeof c.discountedFees==='number'&&c.discountedFees>0?c.discountedFees:typeof c.fees==='number'&&c.fees>=0?c.fees:undefined;
const money=(n:number)=>'₹'+n.toLocaleString('en-IN');
const card=(c:Course):Card=>({name:c.name,slug:c.slug,duration:c.duration,fee:fee(c),level:c.level,mode:c.mode,description:c.shortDescription?.slice(0,200)});
const clean=(s?:string)=>s?.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,900)||'';
const safeLink=(s?:string)=>s&&/^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(s)?s:undefined;
const courseLink=(c:Course):Link=>({label:c.name,href:'/courses/'+encodeURIComponent(c.slug)});
export function redactQuestion(s:string){const input=s.trim();if(/(?:password|passwd|otp|aadhaar|aadhar|pan number|credit card|token|secret|upi|account number|my name|i am called|phone number is|email is|मेरा नाम|पासवर्ड|ओटीपी)/i.test(input))return '[Sensitive question omitted]';
 return input.replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,'[email]').replace(/(?:\+?\d[\d\s().-]{7,}\d)/g,'[number]').replace(/\bhttps?:\/\/\S+/gi,'[link]').slice(0,280);}
function extractFilters(message:string){
 const raw=message.toLowerCase().normalize('NFKC').replace(/,/g,'');
 const m=/(?:under|below|up to|upto|within|budget(?: of| is)?|maximum|max|less than|तक|से कम|ke andar)\s*₹?\s*(\d+(?:\.\d+)?)\s*(k|thousand|हजार|हज़ार)?/i.exec(raw);
 const reverse=/(?:₹\s*)?(\d+(?:\.\d+)?)\s*(k|thousand|हजार|हज़ार)?\s*(?:rs|rupees|रुपये)?\s*(?:se kam|ke andar|tak|से कम|तक)/i.exec(raw);
 const amount=m?Number(m[1])*(m[2]?1000:1):reverse?Number(reverse[1])*(reverse[2]?1000:1):undefined;
 const budget=amount!==undefined&&Number.isFinite(amount)&&amount>=0&&amount<=100000000?amount:undefined;
 const modeMatch=/\b(online|offline|hybrid)\b|ऑनलाइन|ऑफलाइन/.exec(raw);
 const mode=modeMatch?(/online|ऑनलाइन/.test(modeMatch[0])?'Online':/offline|ऑफलाइन/.test(modeMatch[0])?'Offline':'Hybrid'):undefined;
 const followup=/\b(only|those|these|them|filter|what about|inme|isme|unme|in mein|inme se|unmein|in sab)\b|सिर्फ|इनमें|इनमें से/.test(raw);
 const cheapest=/\b(cheapest|lowest(?: price| cost| fees?)?|least expensive|most affordable|low cost|low price|low fees?|cheap|affordable|sabse sasta|sabse sasti|sabse saste|sabse kam|sasta|sasti|saste|sastey|kam fees|kam daam|kam price)\b|सबसे सस्ता|सबसे सस्ती|सबसे सस्ते|कम फीस|कम कीमत|सस्ता|सस्ती|सस्ते/.test(raw);
 const priceOrder=cheapest&&(/\b(courses?|programs?|training|show|find|dikhao|dikhaao|dikhado|dikhaado|which|kaunsa|konsa|fees?|price|cost|those|these|them|inme|isme|unme)\b|कोर्स|प्रशिक्षण|दिखाओ|फीस|कीमत/.test(raw)||/^(?:cheapest|sabse sasta|sabse sasti|सबसे सस्ता)[?.!]*$/.test(raw));
 const modeFilter=!!mode&&/\b(courses|programs|show|find|only|filter|available courses)\b|सिर्फ|कोर्स दिखाओ/.test(raw);
 const level=/\b(beginner|fresher|basic|newbie)\b/.test(raw)?'Beginner':/\b(intermediate)\b/.test(raw)?'Intermediate':/\b(advanced)\b/.test(raw)?'Advanced':undefined;
 let search=raw.replace(m?.[0]||reverse?.[0]||'~no-match~',' ').replace(/\b(only|those|them|these|filter|find|me|show|budget|maximum|max|under|below|cheap|affordable|rupees|rs|within|recommend|suggest|please|around|options|option|online|offline|hybrid)\b|सिर्फ|ऑनलाइन|ऑफलाइन|दिखाओ/g,' ');
 // Explicit budget or listing/filter wording is needed, not a question about one course's mode.
 if(priceOrder)search=search.replace(/\b(?:least expensive|most affordable|lowest price|lowest cost|lowest fees?|low cost|low price|low fees?|sabse kam|kam fees|kam daam|kam price|inme se|in mein|in sab|inme|isme|unme|unmein)\b|सबसे कम|कम फीस|कम कीमत|इनमें से|इनमें/g,' ');
 return {budget,level,mode:mode as Context['mode'],active:budget!==undefined||modeFilter||priceOrder,followup,priceOrder,search:normalize(search)};
}
export function answer(message:string, prior:Context,data:Data,forcedLanguage?:Language):Reply {
 const q=normalizeQuery(message),lang=forcedLanguage||languageOf(message,prior.language),context:Context={...prior,language:lang};
 const tr=(en:string,hi:string,hinglish:string)=>lang==='hi'?hi:lang==='hinglish'?hinglish:en;
 const out=(text:string,intent:string,cards:Card[]=[],links:Link[]=[],suggestions:string[]=[],unanswered=false):Reply=>{if(cards.length)context.candidateSlugs=cards.map(c=>c.slug);return {text,intent,context,cards,links,suggestions,unanswered,...(cards.length?{source:{label:'Published course catalogue',method:'catalog' as const}}:{})};};
 const contactLink={label:tr('Contact our team','संपर्क करें','Team se baat karein'),href:'/contact'};
 const browse={label:tr('Browse courses','कोर्स देखें','Courses dekhein'),href:'/courses'};
 const admissions={label:tr('Apply for admission','प्रवेश आवेदन','Admission apply karein'),href:'/admission'};
 const follow=[tr('Fees','फीस','Fees kitni hai?'),tr('Duration','अवधि','Duration kitna hai?'),tr('Eligibility','योग्यता','Eligibility kya hai?')];
 let topic:Context['topic']=has(q,/\b(fees?|price|cost|charges?|tuition|afford)\b|फीस|शुल्क|कीमत/)?'fee':has(q,/\b(duration|months?|weeks?|how long|how many days|how many months|kitne din|kitna time)\b|अवधि|कितने महीने|समय/)?'duration':has(q,/\b(eligib\w*|qualification|prerequisites?|entry requirements|12th|10th|graduate)\b|योग्यता|पात्रता/)?'eligibility':has(q,/\b(syllabus|curriculum|topics?|modules?|outcomes?|what will i learn|course content)\b|सिलेबस|पाठ्यक्रम/)?'syllabus':has(q,/\b(certificate|certification)\b|प्रमाणपत्र|सर्टिफिकेट/)?'certificate':has(q,/\b(online|offline|hybrid|mode|classroom|remote learning|virtual classes|in person)\b|ऑनलाइन|ऑफलाइन/)?'mode':undefined;
 if(!topic && /\b(how much|kitna|kitni)\b|कितना|कितनी/.test(q))topic='fee';
 const recommendations=has(q,/\b(recommend|suggest|best|beginner|fresher|newbie|career|which course|kaunsa|konsa|kaunse|konse|kaun sa|kon sa|no experience)\b|कौन सा|कौनसा|सुझाव|सुझाएँ|सुझाओ|शुरुआत/)||(/\b(course|courses|program|programs)\b/.test(q)&&/\b(merko|mereko|mujko|mujhe|mujhko|mere liye)\b/.test(q)&&/\b(batao|kero|kro|karo|karna|lena)\b/.test(q));
 const filter=extractFilters(message);
 const searchText=filter.active?normalizeQuery(filter.search):q;
 const rank=rankCourses(searchText,data.courses);
 const candidates=(prior.candidateSlugs||[]).map(slug=>data.courses.find(c=>c.slug===slug)).filter((c):c is Course=>!!c);
 const order=/^(?:(?:the|option|number) )?(first|second|third|fourth|1|2|3|4)(?: one| option| course| please| वाला)?$/.exec(q);
 const chosen=order?candidates[['first','second','third','fourth'].includes(order[1])?['first','second','third','fourth'].indexOf(order[1]):Number(order[1])-1]:undefined;
 const previous=data.courses.find(c=>c.slug===prior.courseSlug);
 let pageCourse=chosen||(rank[0]&&(rank[0].exact||rank[0].score>=5&&rank[0].titleHits>0&&(!rank[1]||rank[0].score>=rank[1].score+3))?rank[0].c:undefined);
 const followUp=!!topic&&(!terms(q.replace(/how long|how many (days|months|weeks)|how much|tuition|charges?|entry requirements|prerequisites?|what will i learn|course content|virtual classes|remote learning|in person|please|only/g,' ')).filter(t=>!['kitne','mahine','din','bata','only'].includes(t)).length||has(q,/\b(it|this|that|same|iska|iski|uski|is course)\b|इसकी|इसका|उसका/));
 if(/^(hi|hello|hey|namaste|नमस्ते|हेलो|good morning|good evening)[ !.]*$/.test(q)){
  return out(tr('Hello! I can help you explore TeknikoAI courses, fees, training modes and admissions. What would you like to know?','नमस्ते! मैं कोर्स, फीस और प्रवेश के बारे में जानकारी दे सकता हूँ।','Namaste! Main courses, fees aur admission mein aapki help kar sakta hoon.'),'greeting',[],[],[tr('Explore courses','कोर्स देखें','Courses dekhein'),tr('Recommend a course','कोर्स सुझाएँ','Course recommend karein'),tr('Contact details','संपर्क','Contact details')]);}
 if(/^(thanks|thank you|thx|shukriya|धन्यवाद|शुक्रिया|ok|okay|ठीक है)$/.test(q))return out(tr('You’re welcome! Ask me anytime about your next step.','आपका स्वागत है! कभी भी पूछें।','Welcome! Aur koi sawal ho to poochiye.'),'thanks');
 if(/\b(reset|start over|new chat)\b/.test(q)){delete context.courseSlug;delete context.interest;delete context.level;delete context.pending;delete context.topic;delete context.candidateSlugs;delete context.budget;delete context.mode;return out(tr('Let’s start fresh. What would you like to learn?','फिर से शुरू करें। आप क्या सीखना चाहते हैं?','Naye se shuru karte hain. Aap kya seekhna chahte hain?'),'reset');}
 if(has(q,/\b(contact|whatsapp|phone|email|address|location|where are you|where is your|office|opening hours|call|human|counsell?or)\b|संपर्क|फोन|पता|कहाँ|व्हाट्सएप/)){
  const c=data.contact;const lines=c?[c.phone&&'Phone: '+c.phone,c.email&&'Email: '+c.email,c.address&&'Address: '+c.address,c.openingHours&&'Hours: '+c.openingHours].filter(Boolean):[];
  const links:Link[]=[contactLink];const digits=c?.whatsapp?.replace(/\D/g,'');if(digits&&digits.length>=10&&digits.length<=15)links.push({label:'WhatsApp',href:'https://wa.me/'+(digits.length===10?'91'+digits:digits)});
  return out(lines.length?tr('Here are our published contact details:','हमारे प्रकाशित संपर्क विवरण:','Hamari contact details:')+'\n'+lines.join('\n'):tr('Please use our contact page to reach the team.','टीम से संपर्क करने के लिए संपर्क पेज देखें।','Team se baat karne ke liye contact page dekhein.'),'contact',[],links);}
 if(has(q,/\b(admission|enroll\w*|register|apply|join|registration|admission process)\b|प्रवेश|एडमिशन|दाखिला/))return out(tr('You can apply through our admission page. Choose your course and submit the form; our team can confirm batch availability and next steps.','प्रवेश पेज पर कोर्स चुनकर फॉर्म भरें। हमारी टीम बैच और आगे की जानकारी की पुष्टि करेगी।','Admission page par course choose karke form submit karein. Team batch availability aur next steps confirm karegi.'),'admission',[],[admissions,contactLink]);
 const kb=retrieve(message,data.knowledge,lang);
 const knowledgeReply=()=>{const entry=kb!.entry;const link=safeLink(entry.link);return {...out(clean(entry.answer),'knowledge',[],link?[{label:'More information',href:link}]:[]),source:{label:entry.source||'Knowledge base',method:kb!.method,score:kb!.score,matched:kb!.matched}};};
 if(kb&&!pageCourse&&!followUp&&!recommendations&&!filter.active)return knowledgeReply();
 if(has(q,/\b(placement|job|salary|hiring|internship|guarantee)\b|प्लेसमेंट|नौकरी|इंटर्नशिप/))return out(tr('Explore the published placement opportunities on our Careers & Placements page. I cannot guarantee a job, salary or hiring outcome. Our team can explain current assistance.','प्रकाशित प्लेसमेंट अवसर देखें। मैं नौकरी या वेतन की गारंटी नहीं दे सकता।','Placement page par current opportunities dekhein. Job ya salary ki guarantee nahi de sakta.'),'placement',[],[{label:'Placements',href:'/placements'},contactLink]);
 // Comparison resolves each named course separately; never guesses between ambiguous titles.
 const comparison=/\b(compare|comparison|versus|vs|difference between)\b|तुलना/.test(q);
 if(comparison){
  if(!data.catalogAvailable)return out(tr('Course catalogue unavailable. Please try again later.','कोर्स सूची उपलब्ध नहीं है।','Course list abhi available nahi hai.'),'unavailable',[],[browse]);
  const parts=q.replace(/^(compare|comparison of|difference between|what is the difference between) /,'').split(/\b(?:vs|versus|and)\b/).map(v=>v.trim()).filter(Boolean);
  const picks=parts.length===2?parts.map(p=>{const r=rankCourses(p,data.courses);return r[0]&&(r[0].exact||r[0].titleHits>0&&(!r[1]||r[0].score>=r[1].score+3))?r[0].c:undefined;}):[];
  const list=(picks.length===2&&picks.every(Boolean)?picks as Course[]:parts.length===1&&candidates.length===2&&/\b(compare them|compare both|compare these|compare courses)\b/.test(q)?candidates:[]);
  if(list.length!==2||list[0].slug===list[1].slug)return out(tr('Please give me two specific course names to compare, for example Python vs another course.','तुलना के लिए दो कोर्स के नाम बताएं।','Compare karne ke liye do specific course names batayein.'),'compare_clarify',[],[browse]);
  delete context.courseSlug;delete context.pending;delete context.topic;
  const rows=list.map(c=>c.name+'\n'+[tr('Fee','फीस','Fees')+': '+(fee(c)===undefined?'Not listed':money(fee(c)!)),tr('Duration','अवधि','Duration')+': '+(c.duration||'Not listed'),tr('Level','स्तर','Level')+': '+(c.level||'Not listed'),tr('Mode','प्रकार','Mode')+': '+(c.mode||'Not listed')].join(' · '));
  return {...out(tr('Here is a comparison of the published details:','प्रकाशित जानकारी की तुलना:','Published details ka comparison:')+'\n\n'+rows.join('\n\n'),'comparison',list.map(card),list.map(courseLink),list.map(c=>c.name)),source:{label:'Published course catalogue',method:'catalog'}};
 }
 if(filter.active){
  if(!data.catalogAvailable)return out(tr('Course catalogue unavailable.','कोर्स सूची उपलब्ध नहीं है।','Course list abhi available nahi hai.'),'unavailable',[],[browse]);
  const query=terms(searchText);
  const usePrior=filter.followup&&candidates.length>0&&query.length===0;
  const relevant=usePrior?candidates:query.length?rank.map(r=>r.c):data.courses;
  const budget=filter.budget??(usePrior?prior.budget:undefined),mode=filter.mode??(usePrior?prior.mode:undefined),level=filter.level??(usePrior?prior.level:undefined);
  context.budget=budget;context.mode=mode;context.level=level;delete context.pending;delete context.topic;delete context.courseSlug;context.candidateSlugs=[];
  const list=relevant.filter(c=>(budget===undefined||(fee(c)!==undefined&&fee(c)!<=budget))&&(!mode||c.mode===mode||(mode==='Online'||mode==='Offline')&&c.mode==='Hybrid')&&(!level||c.level===level||c.level==='All Levels')&&(!filter.priceOrder||fee(c)!==undefined)).sort((a,b)=>(fee(a)??Infinity)-(fee(b)??Infinity)).slice(0,4);
  if(!list.length&&filter.priceOrder)return out(tr('I could not find a matching published course with a listed fee.','दिए गए मानदंडों के अनुसार प्रकाशित फीस वाला कोर्स नहीं मिला।','Matching course ki published fee nahi mili.'),'filter_no_match',[],[browse,contactLink],[],true);
  if(!list.length)return out(tr('No published course matches those filters. Try a different budget or training mode.','इन शर्तों से मेल खाता कोर्स नहीं मिला।','In filters se matching published course nahi mila.'),'filter_no_match',[],[browse,contactLink],[],true);
  if(filter.priceOrder){
   const min=fee(list[0])!;
   const scope=usePrior?tr('Among the displayed courses','दिखाए गए कोर्स में','Dikhaye gaye courses mein'):query.length?tr('Among the matching courses','मेल खाने वाले कोर्स में','Matching courses mein'):tr('In the published catalogue','प्रकाशित कोर्स सूची में','Published course catalogue mein');
   const summary=tr(' the lowest listed fee is ',' सबसे कम प्रकाशित फीस ',' sabse kam listed fees ');
   const text=scope+summary+money(min)+tr('. Here are the lowest-priced courses, starting with the cheapest.',' है। ये सबसे कम फीस वाले कोर्स हैं।',' hai. Ye courses lowest fee se shuru karke dikhaye gaye hain.');
   return out(text,'course_filter',list.map(card),[browse],list.map(c=>c.name));
  }
  const criteria=[budget!==undefined?tr('up to ','अधिकतम ','budget ')+money(budget):'',mode||'',level||''].filter(Boolean).join(' · ');
  return {...out(tr('Published courses matching your filters:','आपकी पसंद के अनुसार प्रकाशित कोर्स:','Aapke filters ke matching courses:')+' '+criteria,'course_filter',list.map(card),[browse],list.map(c=>c.name)),source:{label:'Published course catalogue',method:'catalog'}};
 }
 if((recommendations&&!chosen&&!(pageCourse&&topic))||(prior.pending==='recommendation'&&!chosen&&!topic)){
  const level=has(q,/\b(beginner|fresher|no experience|new|basic|12th|10th)\b|शुरुआत|फ्रेशर/)?'Beginner':has(q,/\b(advanced|experienced)\b|अनुभवी/)?'Advanced':has(q,/\b(intermediate)\b/)?'Intermediate':prior.level;
  const interest=rank.length?terms(q).filter(t=>!['experience','completed','pass','student','fresher','years','kaunse','konse'].includes(t)).join(' ').slice(0,150):prior.pending==='recommendation'?prior.interest:undefined;
  context.level=level;context.interest=interest;context.pending='recommendation';
  if(!interest&&!level)return out(tr('I can recommend a course. What interests you, and are you a beginner or do you have experience?','मैं कोर्स सुझा सकता हूँ। आपकी रुचि क्या है और आपका अनुभव कितना है?','Bilkul! Aap kis field mein course karna chahte hain — AI, software development ya data analytics? Aur aap beginner hain ya aapko pehle se experience hai?'),'recommendation_prompt',[],[],['AI','Software development','Data analytics','Beginner']);
  if(!data.catalogAvailable)return out(tr('The course catalogue is temporarily unavailable. Please check the courses page.','कोर्स सूची अभी उपलब्ध नहीं है।','Course list abhi available nahi hai.'),'unavailable',[],[browse]);
  const relevant=interest?rankCourses(interest,data.courses).map(x=>x.c):data.courses;
  const filtered=level?relevant.filter(c=>c.level===level||c.level==='All Levels'):relevant;
  const list=filtered.slice(0,4);
  if(!list.length)return out(tr('I could not find a published course matching those preferences. You can browse all courses or contact the team.','आपकी पसंद से मेल खाता प्रकाशित कोर्स नहीं मिला।','Aapki preference ke hisaab se course nahi mila.'),'recommendation_no_match',[],[browse,contactLink],[],true);
  if(!level)return out(tr('These published courses match your interests. Are you a beginner, intermediate or advanced learner?','ये कोर्स आपकी रुचि से मेल खाते हैं। आपका अनुभव स्तर क्या है?','Ye courses aapki interest se match karte hain. Aap beginner, intermediate ya advanced hain?'),'recommendation_prompt',list.map(card),[browse],['Beginner','Intermediate','Advanced']);
  delete context.pending;context.courseSlug=list.length===1?list[0].slug:undefined;
  return out(tr('These published courses match your interests and experience level. Open any course to check the complete details.','ये प्रकाशित कोर्स आपकी रुचि और अनुभव के अनुसार हैं।','Ye published courses aapki interest aur experience level ko match karte hain.'),'recommendation',list.map(card),[browse],follow);}
 const selected=pageCourse||(followUp&&!rank.length?previous:undefined);
 if(selected){
  const c=selected;context.courseSlug=c.slug;const field=topic||(prior.pending==='course'?prior.topic:undefined)||'details';context.topic=field;delete context.pending;
  const notListed=tr('Not currently listed. Please confirm with our team.','यह जानकारी अभी उपलब्ध नहीं है। टीम से पुष्टि करें।','Ye information abhi listed nahi hai. Team se confirm karein.');
  const label={fee:tr('Fee','फीस','Fees'),duration:tr('Duration','अवधि','Duration'),eligibility:tr('Eligibility','योग्यता','Eligibility'),syllabus:tr('Syllabus','पाठ्यक्रम','Syllabus'),certificate:tr('Certification','प्रमाणपत्र','Certification'),mode:tr('Training mode','प्रशिक्षण का प्रकार','Training mode'),details:''};
  let value='';if(field==='fee')value=fee(c)===undefined?notListed:money(fee(c)!);else if(field==='duration')value=clean(c.duration)||notListed;else if(field==='eligibility')value=clean(c.eligibility)||notListed;else if(field==='certificate')value=clean(c.certificationInfo)||notListed;else if(field==='mode')value=clean(c.mode)||notListed;else if(field==='syllabus')value=(c.syllabus?.length?c.syllabus:c.modules?.map(m=>m.title)||[]).slice(0,12).join('\n• ')||notListed;
  const text=field==='details'?(clean(c.shortDescription||c.fullDescription)||tr('Here is the published course information.','यह प्रकाशित कोर्स जानकारी है।','Yeh course ki published details hain.')):label[field]+': '+value;
  const additional=field==='fee'&&/\b(duration|how long|months?|weeks?)\b|अवधि/.test(q)?'\n'+label.duration+': '+(clean(c.duration)||notListed):'';
  return {...out(c.name+'\n'+text+additional,'course_'+field,[card(c)],[courseLink(c)],follow),source:{label:'Published course catalogue',method:'catalog'}};
 }
 if(topic||rank.length||has(q,/\b(course|courses|programs?|training|learn|study|coding|explore)\b|कोर्स|प्रशिक्षण|सीख/)){
  if(!data.catalogAvailable)return out(tr('The course catalogue is temporarily unavailable. Please visit the course page or contact us.','कोर्स सूची अभी उपलब्ध नहीं है।','Course list abhi available nahi hai.'),'unavailable',[],[browse,contactLink]);
  delete context.courseSlug;context.candidateSlugs=[];if(topic){context.pending='course';context.topic=topic;}else{delete context.pending;delete context.topic;}
  const list=rank.length?rank.slice(0,4).map(x=>x.c):terms(q).length?[]:(candidates.length?candidates:data.courses).slice(0,4);
  if(!list.length&&terms(q).length)return out(tr('I could not find a matching published course. Try another topic or browse our catalogue.','मेल खाता प्रकाशित कोर्स नहीं मिला।','Matching published course nahi mila.'),'course_no_match',[],[browse,contactLink],[],true);
  return out(tr(topic?'Which course do you mean? Choose one below or type its name.':'Here are available published courses. Select a course or tell me your area of interest.',topic?'आप किस कोर्स की बात कर रहे हैं?':'ये उपलब्ध प्रकाशित कोर्स हैं।',topic?'Aap kaunse course ki baat kar rahe hain?':'Ye available courses hain.'),'course_list',list.map(card),[browse],list.map(c=>c.name));}
 if(kb&&!filter.active&&!rank.length&&!followUp)return knowledgeReply();
 return out(tr('I don’t have a verified answer to that yet. I can help with course information, admissions and contact details, or you can speak with our team.','मेरे पास अभी इसका सत्यापित उत्तर नहीं है। आप हमारी टीम से संपर्क कर सकते हैं।','Iska verified answer mere paas abhi nahi hai. Aap team se baat kar sakte hain.'),'unknown',[],[contactLink],[tr('Explore courses','कोर्स देखें','Courses dekhein'),tr('Admission','प्रवेश','Admission ki jankari'),tr('Contact details','संपर्क','Contact details batao')],true);
}
