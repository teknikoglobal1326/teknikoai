import test from 'node:test';
import assert from 'node:assert/strict';
import {answer,type Course} from './engine';
import {retrieve,semanticTerms} from './retrieval';
const courses:Course[]=[
 {name:'Python Programming',slug:'python',fees:10000,discountedFees:8000,duration:'3 months',mode:'Hybrid',level:'Beginner',category:{name:'Software Development'}},
 {name:'AI Automation for Business',slug:'ai-business',fees:12000,duration:'2 months',mode:'Online',level:'Beginner',category:{name:'AI Development'}},
 {name:'AI Automation Advanced',slug:'ai-advanced',fees:24000,duration:'6 months',mode:'Offline',level:'Advanced',category:{name:'AI Development'}},
 {name:'Data Analytics',slug:'analytics',fees:9500,mode:'Online',level:'Beginner',category:{name:'Data Analytics'}},
];
const knowledge=[
 {question:'Do you offer EMI payment?',answer:'Installment options depend on approval.',keywords:['installments','payment'],source:'Admin knowledge base',link:'/faqs'},
 {question:'Are weekend batches available?',answer:'Weekend batches are subject to schedule.',keywords:['weekend','batch'],source:'Published FAQ',link:'/faqs'},
 {question:'Are recorded classes available?',answer:'Recordings are available on selected courses.',keywords:['recorded classes'],source:'Published FAQ',link:'/faqs'},
 {question:'Is a demo class available?',answer:'Contact us to arrange a demo.',keywords:['trial session'],source:'Admin knowledge base',link:'/contact'},
];
const data={courses,knowledge,contact:null,catalogAvailable:true};
test('concept vectors match paraphrases with source and ranking score',()=>{
 const r=answer('Can I pay in parts?',{},data);
 assert.equal(r.intent,'knowledge');assert.match(r.text,/Installment options/);
 assert.equal(r.source?.method,'semantic');assert.equal(r.source?.label,'Admin knowledge base');assert.ok((r.source?.score||0)>.65);
});
test('weekend synonym and Hindi phrase interpretation',()=>{
 assert.equal(answer('Saturday sessions?',{},data).intent,'knowledge');
 assert.ok(semanticTerms('शनिवार बैच').includes('weekend'));
 assert.equal(answer('शनिवार बैच',{},data).intent,'knowledge');
});
test('exact knowledge answer even without enough concept terms',()=>{
 assert.equal(retrieve('Hello there',[{question:'Hello there',answer:'Welcome'}],'en')?.method,'exact');
});
test('single generic concept is insufficient; close competing answers abstain',()=>{
 assert.equal(retrieve('payment',knowledge,'en'),null);
 const docs=[{question:'Can I attend weekend classes?',answer:'Yes'},{question:'Can I attend weekend sessions?',answer:'No'}];
 assert.equal(retrieve('Saturday batches',docs,'en'),null);
 assert.equal(answer('how to repair a bicycle?',{},data).unanswered,true);
});
test('compare precisely named courses and ask when ambiguous',()=>{
 const r=answer('Compare Python vs Data Analytics',{},data);
 assert.equal(r.intent,'comparison');assert.deepEqual(r.cards.map(c=>c.slug),['python','analytics']);assert.match(r.text,/₹8,000/);assert.match(r.text,/₹9,500/);
 assert.equal(answer('Compare AI vs Python',{},data).intent,'compare_clarify');
});
test('budget filtering respects discounted fee and sorted results',()=>{
 const r=answer('Courses under ₹10,000',{},data);
 assert.equal(r.intent,'course_filter');assert.deepEqual(r.cards.map(c=>c.slug),['python','analytics']);
 assert.deepEqual(answer('AI courses under 15k',{},data).cards.map(c=>c.slug),['ai-business']);
 assert.equal(answer('Courses under 100',{},data).intent,'filter_no_match');
});
test('training mode and follow-up ordinal remember displayed candidates',()=>{
 const r=answer('Show online courses',{},data);
 assert.deepEqual(r.cards.map(c=>c.slug),['python','analytics','ai-business']);
 assert.equal(answer('second one',r.context,data).context.courseSlug,'analytics');
 const r2=answer('AI Automation fees',{},data);
 const picked=answer('first one',r2.context,data);
 assert.equal(picked.intent,'course_fee');assert.equal(picked.context.courseSlug,r2.cards[0].slug);
});
test('multiple course attributes are grounded in the same record',()=>{
 const r=answer('Python fees and duration',{},data);
 assert.match(r.text,/₹8,000/);assert.match(r.text,/3 months/);
 assert.equal(r.source?.method,'catalog');
});
test('filter and comparison degrade when catalogue is unavailable',()=>{
 const unavailable={...data,courses:[],catalogAvailable:false};
 assert.equal(answer('Courses under 10k',{},unavailable).intent,'unavailable');
 assert.equal(answer('Compare Python vs AI',{},unavailable).intent,'unavailable');
});
test('unknown course cannot inherit last course silently',()=>{
 const r=answer('Python',{},data);
 assert.notEqual(answer('Quantum Physics fees',r.context,data).context.courseSlug,'python');
});
test('Hinglish course recommendation with common spelling mistakes',()=>{
 for(const message of ['merko course recoemdt kero','merko course reccomend kero','mujhe course recommend karo','mereko course suggest kro','merko konsa course lena chahiye','merko course btao']){
  const r=answer(message,{},data);
  assert.equal(r.intent,'recommendation_prompt',message);assert.equal(r.context.language,'hinglish',message);
  assert.equal(r.context.pending,'recommendation');assert.equal(r.unanswered,false);assert.match(r.text,/Bilkul/);
 }
});
test('Hinglish topic and experience follow-up use real course data',()=>{
 const r=answer('merko course recoemdt kero',{},data);
 const next=answer('AI',r.context,data);
 assert.equal(next.intent,'recommendation_prompt');assert.ok(next.cards.some(c=>c.slug==='ai-business'));
 const final=answer('beginner hu',next.context,data);
 assert.equal(final.intent,'recommendation');assert.deepEqual(final.cards.map(c=>c.slug),['ai-business']);assert.equal(final.context.language,'hinglish');
});
test('Hinglish specific topic recommendation does not match filler words',()=>{
 const r=answer('merko AI course reccomend kero',{},data);
 assert.equal(r.intent,'recommendation_prompt');assert.equal(r.context.interest,'ai');
 assert.ok(r.cards.some(c=>c.slug==='ai-business'));
});
test('public fresh English context recognises screenshot Hinglish and cheapest intent',()=>{
 const fixtures=[...courses,{name:'Unpriced Course',slug:'unpriced',level:'Beginner'}];
 for(const prior of [{},{language:'en' as const,pending:'recommendation' as const,interest:'ai',candidateSlugs:['ai-business','ai-advanced']}]) {
  const r=answer('muje sabse sasta course dikhao',prior,{...data,courses:fixtures});
  assert.equal(r.context.language,'hinglish');assert.equal(r.intent,'course_filter');
  assert.equal(r.cards[0].slug,'python');assert.equal(r.cards[0].fee,8000);assert.ok(!r.cards.some(c=>c.slug==='unpriced'));
  assert.match(r.text,/sabse kam listed fees ₹8,000 hai/);assert.equal(r.context.pending,undefined);
 }
});
test('cheapest query respects subject and avoids stale recommendation state',()=>{
 const r=answer('muje sabse sasta AI course dikhao',{language:'en',pending:'recommendation',interest:'python'},data);
 assert.equal(r.context.language,'hinglish');assert.equal(r.cards[0].slug,'ai-business');assert.equal(r.cards.length,2);
});
test('Hindi and English cheapest price requests have matching language and prices',()=>{
 const hindi=answer('मुझे सबसे सस्ता कोर्स दिखाओ',{language:'en'},data);assert.equal(hindi.context.language,'hi');assert.equal(hindi.cards[0].slug,'python');assert.match(hindi.text,/सबसे कम प्रकाशित फीस/);
 const en=answer('Show me the cheapest course',{language:'hinglish'},data);assert.equal(en.context.language,'en');assert.equal(en.cards[0].slug,'python');assert.match(en.text,/lowest listed fee/);
});
test('natural Hinglish budget placement and short follow-up language',()=>{
 const r=answer('muje 10k se kam course dikhao',{},data);
 assert.equal(r.context.language,'hinglish');assert.equal(r.intent,'course_filter');assert.deepEqual(r.cards.map(c=>c.slug),['python','analytics']);
 const next=answer('first one',r.context,data);assert.equal(next.context.language,'hinglish');assert.equal(next.context.courseSlug,'python');
});
test('cheapest requests without a published price do not invent a fee',()=>{
 const r=answer('sabse sasta course dikhao',{}, {...data,courses:[{name:'Course A',slug:'a'}]});
 assert.equal(r.intent,'filter_no_match');assert.equal(r.cards.length,0);assert.match(r.text,/published fee nahi mili/);
});
