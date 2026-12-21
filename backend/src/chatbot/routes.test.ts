// HTTP integration test: real Express router and auth, mocked MongoDB reads/writes.
// Never uses a live database or network service.
import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import {AddressInfo} from 'node:net';
import router from './routes';
import {errorHandler} from '../middleware/error.middleware';
import {env} from '../config/env';
import {User} from '../models/User';
import {Role} from '../models/Role';
import {Course} from '../models/Course';
import {Page} from '../models/Page';
import {WebsiteSettings} from '../models/WebsiteSettings';
import {ChatbotConfig,ChatbotKnowledge,ChatbotMetric,ChatbotUnanswered} from './models';

function query<T>(value:T){
 const result={select:()=>result,populate:()=>result,sort:()=>result,limit:()=>result,lean:async()=>value};
 return result;
}
test('chatbot HTTP routes enforce roles, validation, and non-logging preview',async()=>{
 const restore:(()=>void)[]=[];
 const stub=(target:any,key:string,replacement:any)=>{const old=target[key];target[key]=replacement;restore.push(()=>{target[key]=old;});};
 let metricWrites=0,unansweredWrites=0;
 stub(ChatbotConfig,'findOne',()=>query({enabled:true,collectUnanswered:true}));
 stub(Course,'find',()=>query([{name:'Python Programming',slug:'python',fees:10000,discountedFees:8000,duration:'3 months',level:'Beginner',mode:'Hybrid'}]));
 stub(WebsiteSettings,'findOne',()=>query({siteName:'TeknikoAI',homepageSections:[]}));
 stub(ChatbotKnowledge,'find',()=>query([{question:'Do you offer EMI payment?',answer:'Ask the team about installments.',keywords:['payment','installment'],language:'en',link:'/contact'}]));
 stub(Page,'findOne',()=>query(null));
 stub(ChatbotMetric,'updateOne',async()=>{metricWrites++;});
 stub(ChatbotUnanswered,'updateOne',async()=>{unansweredWrites++;});
 stub(User,'findById',async(id:string)=>({_id:id,isActive:true,tokenVersion:0,role:id==='admin'?'Admin':'Student'}));
 stub(Role,'findOne',async()=>({permissions:[]}));
 const app=express();app.use(express.json());app.use('/api/chatbot',router);app.use(errorHandler);
 const server=app.listen(0,'127.0.0.1');await new Promise<void>((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 const base='http://127.0.0.1:'+(server.address() as AddressInfo).port+'/api/chatbot';
 const token=(userId:string)=>jwt.sign({userId,tokenVersion:0,role:userId==='admin'?'Admin':'Student'},env.jwtAccessSecret,{expiresIn:'5m'});
 const post=(path:string,body:unknown,auth?:string)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},body:JSON.stringify(body)});
 try{
  const status=await fetch(base+'/status');assert.equal(status.status,200);assert.deepEqual((await status.json()).data,{enabled:true,collectUnanswered:true,engineVersion:'3.1'});
  assert.equal((await post('/chat',{message:''})).status,400);
  assert.equal((await post('/admin/preview',{message:'Python fees'})).status,401);
  assert.equal((await post('/admin/preview',{message:'Python fees'},token('student'))).status,403);
  const lab=await post('/admin/preview',{message:'Python fees',shareUnanswered:true},token('admin'));assert.equal(lab.status,200);
  const preview=await lab.json();assert.match(preview.data.text,/₹8,000/);assert.equal(preview.data.diagnostics.engineVersion,'3.1');
  assert.equal(metricWrites,0);assert.equal(unansweredWrites,0);
  assert.equal(preview.data.generation.mode,'retrieval');
  const hinglish=await post('/admin/preview',{message:'merko course recoemdt kero'},token('admin'));
  assert.equal(hinglish.status,200);
  const recommendation=await hinglish.json();
  assert.equal(recommendation.data.intent,'recommendation_prompt');
  assert.equal(recommendation.data.context.language,'hinglish');
  assert.equal(recommendation.data.unanswered,false);
  assert.equal(metricWrites,0);assert.equal(unansweredWrites,0);
  const question={message:'muje sabse sasta course dikhao',context:{language:'en',pending:'recommendation',interest:'AI'}};
  const testPrice=await post('/admin/preview',question,token('admin'));assert.equal(testPrice.status,200);
  const adminPrice=(await testPrice.json()).data;assert.equal(adminPrice.context.language,'hinglish');assert.equal(adminPrice.intent,'course_filter');
  const homePrice=await post('/chat',question);assert.equal(homePrice.status,200);
  const publicPrice=(await homePrice.json()).data;assert.equal(publicPrice.context.language,'hinglish');assert.equal(publicPrice.text,adminPrice.text);assert.deepEqual(publicPrice.cards,adminPrice.cards);assert.equal(publicPrice.cards[0].fee,8000);
  assert.equal(metricWrites,1);
  const reply=await post('/chat',{message:'Can I pay in parts?'});assert.equal(reply.status,200);assert.equal((await reply.json()).data.intent,'knowledge');
  assert.equal(metricWrites,2);
  await post('/chat',{message:'How to repair a bicycle?'});assert.equal(unansweredWrites,0);
  await post('/chat',{message:'How to repair a bicycle?',shareUnanswered:true});assert.equal(unansweredWrites,1);
 }finally{await new Promise<void>(resolve=>server.close(()=>resolve()));for(const fn of restore.reverse())fn();}
});
