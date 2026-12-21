import test from 'node:test';
import assert from 'node:assert/strict';
import { answer, redactQuestion, type Course } from './engine';

const courses: Course[] = [
  { name:'Python Programming',slug:'python-programming',duration:'3 months', fees:10000, discountedFees:8000,category:{name:'Software development'},level:'Beginner',mode:'Hybrid',eligibility:'Basic computer literacy'},
  { name:'AI Automation for Business',slug:'ai-automation-business',duration:'2 months',fees:12000,level:'Beginner',category:{name:'AI Development'} },
  { name:'AI Automation Advanced',slug:'ai-automation-advanced',duration:'6 months',fees:24000,level:'Advanced',category:{name:'AI Development'} },
];
const data = {courses,knowledge:[{question:'Do you offer weekend batches?',answer:'Weekend batches depend on current availability.',keywords:['weekend','batch'],link:'/contact'}],contact:{email:'support@example.test',whatsapp:'9999999999'},catalogAvailable:true};

test('greeting and public course list',()=>{
  assert.equal(answer('Hello',{},data).intent,'greeting');
  assert.equal(answer('Explore courses',{},data).cards.length,3);
  assert.equal(answer('कोर्स देखें',{},data).cards.length,3);
});
test('exact and misspelled course matches, discounted fee and follow-up',()=>{
  const r=answer('Pythn fees',{},data);
  assert.equal(r.intent,'course_fee');assert.match(r.text,/₹8,000/);
  assert.match(answer('Duration?',r.context,data).text,/3 months/);
  assert.match(answer('How much?',r.context,data).text,/₹8,000/);
});
test('ambiguous course asks for clarification and remembers requested topic',()=>{
  const r=answer('AI Automation fees',{},data);
  assert.equal(r.context.pending,'course');assert.equal(r.cards.length,2);
  assert.match(answer('AI Automation Advanced',r.context,data).text,/₹24,000/);
});
test('recommendation collects interest and level',()=>{
  const r=answer('Recommend a course',{},data);
  assert.equal(r.intent,'recommendation_prompt');
  const r2=answer('AI',r.context,data);
  const r3=answer('Beginner',r2.context,data);
  assert.equal(r3.intent,'recommendation');assert.deepEqual(r3.cards.map(c=>c.slug),['ai-automation-business']);
});
test('Hindi and Hinglish',()=>{
  const r=answer('पायथन की फीस कितनी है',{},data);
  assert.equal(r.context.language,'hi');assert.match(r.text,/₹8,000/);
  const r2=answer('Python fees kitni hai',{},data);
  assert.equal(r2.context.language,'hinglish');assert.match(r2.text,/₹8,000/);
});
test('FAQ, contact, admission and unknown',()=>{
  assert.equal(answer('Do you offer weekend batches?',{},data).intent,'knowledge');
  assert.match(answer('Contact details',{},data).text,/support@example.test/);
  assert.equal(answer('Admission',{},data).links[0].href,'/admission');
  assert.equal(answer('How to repair a bicycle?',{},data).unanswered,true);
});
test('catalog unavailable and missing details do not invent facts',()=>{
  assert.equal(answer('Explore courses',{}, {...data,courses:[],catalogAvailable:false}).intent,'unavailable');
  assert.match(answer('Python syllabus',{},data).text,/Not currently listed/);
});
test('redact email, phone and secret-related question',()=>{
  assert.equal(redactQuestion('password ABC123'),'[Sensitive question omitted]');
  assert.equal(redactQuestion('Contact me at a@example.test and 9999999999'),'Contact me at [email] and [number]');
});
