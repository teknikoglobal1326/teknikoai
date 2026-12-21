import test from 'node:test';
import assert from 'node:assert/strict';
import {answer} from './engine';
import {respond,ENGINE_VERSION,type Data} from './v3';

const data:Data={
 courses:[
  {name:'Python Programming',slug:'python',fees:10000,discountedFees:8000,duration:'3 months',level:'Beginner'},
  {name:'AI Automation',slug:'ai-automation',fees:35000,duration:'6 months',level:'Intermediate'},
 ],
 knowledge:[{question:'Do you offer EMI payment?',answer:'Ask the team about installments.',keywords:['payment','installment'],source:'Admin knowledge base',link:'/contact'}],
 contact:null,catalogAvailable:true,
};
test('owned engine returns exactly the built-in knowledge response without network calls',()=>{
 const previous=globalThis.fetch;
 globalThis.fetch=(()=>{throw new Error('Unexpected network request from chatbot engine');}) as typeof fetch;
 try{
  for(const question of ['Python fees and duration','merko course recoemdt kero','muje sabse sasta course dikhao','Can I pay in parts?','कोर्स देखें','How to repair a bicycle?']){
   const expected=answer(question,{},data);
   const {generation,...actual}=respond(question,{},data);
   assert.deepEqual(actual,expected);
   assert.equal(generation.mode,'retrieval');
   assert.equal(generation.reason,expected.unanswered?'needs_review':'grounded');
  }
 }finally{globalThis.fetch=previous;}
 assert.equal(ENGINE_VERSION,'3.1');
});
test('recommendation typo and Hindi/English context remain functional',()=>{
 const result=respond('merko course recoemdt kero',{},data);
 assert.equal(result.intent,'recommendation_prompt');
 assert.equal(result.context.language,'hinglish');
 assert.equal(result.unanswered,false);
 const hindi=respond('कोर्स देखें',{},data);assert.equal(hindi.context.language,'hi');
});
test('cheapest course overrides previous recommendation context and preserves actual price',()=>{
 const result=respond('muje sabse sasta course dikhao',{language:'en',pending:'recommendation',interest:'AI'},data);
 assert.equal(result.context.language,'hinglish');
 assert.equal(result.intent,'course_filter');
 assert.equal(result.cards[0].fee,8000);
 assert.match(result.text,/₹8,000/);
});
test('unmatched request returns honest review fallback',()=>{
 const result=respond('How to repair a bicycle?',{},data);
 assert.equal(result.unanswered,true);
 assert.equal(result.generation.reason,'needs_review');
});
