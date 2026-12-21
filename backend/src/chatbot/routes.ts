import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { createHash } from 'crypto';
import { Course } from '../models/Course';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { Page, VISUAL_SECTION } from '../models/Page';
import { authenticate, authorizeRoles } from '../middleware/auth.middleware';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { respond, ENGINE_VERSION } from './v3';
import { redactQuestion, type Course as CourseData, type Knowledge, type Contact } from './engine';
import { ChatbotConfig, ChatbotKnowledge, ChatbotMetric, ChatbotUnanswered } from './models';

const router=Router();
const limit=rateLimit({windowMs:60_000,max:35,standardHeaders:true,legacyHeaders:false,message:{success:false,message:'Please wait a moment before sending another question.'}});
const contextSchema=z.object({
  courseSlug:z.string().max(200).optional(), interest:z.string().max(150).optional(), level:z.string().max(40).optional(),
  pending:z.enum(['course','recommendation']).optional(),topic:z.enum(['fee','duration','eligibility','syllabus','certificate','mode','details']).optional(),
  language:z.enum(['en','hi','hinglish']).optional(), candidateSlugs:z.array(z.string().max(200)).max(4).optional(),
  budget:z.number().nonnegative().max(100000000).optional(),mode:z.enum(['Online','Offline','Hybrid']).optional(),
}).default({});
const questionSchema=z.object({message:z.string().trim().min(1).max(500),context:contextSchema,shareUnanswered:z.boolean().default(false)});
const knowledgeSchema=z.object({
  question:z.string().trim().min(3).max(300),
  answer:z.string().trim().min(3).max(1500),
  keywords:z.array(z.string().trim().min(1).max(60)).max(12).default([]),
  language:z.enum(['en','hi','hinglish']).default('en'),
  link:z.string().max(250).refine(v=>v===''||/^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(v),'Use a local website path, such as /courses').default(''),
  active:z.boolean().default(true),
});
const settingsSchema=z.object({enabled:z.boolean(),collectUnanswered:z.boolean()});
let dataCache:{expires:number;data:{courses:CourseData[];knowledge:Knowledge[];contact:Contact|null;catalogAvailable:boolean}}|undefined;
let loading:Promise<NonNullable<typeof dataCache>['data']>|undefined;
let configCache:{expires:number;data:{enabled:boolean;collectUnanswered:boolean}}|undefined;
async function config(){
  if(configCache&&configCache.expires>Date.now())return configCache.data;
  const row=await ChatbotConfig.findOne({key:'global'}).select('enabled collectUnanswered').lean();
  const data={enabled:row?.enabled??true,collectUnanswered:row?.collectUnanswered??true};
  configCache={data,expires:Date.now()+15_000};return data;
}
async function catalog(){
  if(dataCache&&dataCache.expires>Date.now())return dataCache.data;
  if(loading)return loading;
  loading=(async()=>{
    // Select only public fields. Never return student records, SMTP settings or payment credentials.
    const [courses,settings,entries,faq]=await Promise.allSettled([
      Course.find({isActive:true}).select('name slug category shortDescription fullDescription duration fees discountedFees level mode eligibility certificationInfo syllabus modules learningOutcomes isFeatured').populate('category','name').sort({isFeatured:-1,name:1}).limit(1000).lean(),
      WebsiteSettings.findOne().select('siteName phone email whatsapp address openingHours homepageSections').lean(),
      ChatbotKnowledge.find({active:true}).sort({updatedAt:-1}).limit(500).lean(),
      Page.findOne({slug:'faqs',isPublished:true}).select('sections').lean(),
    ]);
    const knowledge:Knowledge[]=entries.status==='fulfilled'?entries.value.map(k=>({question:k.question,answer:k.answer,keywords:k.keywords,language:k.language as Knowledge['language'],link:k.link,source:'Admin knowledge base'})):[];
    if(faq.status==='fulfilled'&&faq.value)for(const section of faq.value.sections||[]){
      if(section.heading===VISUAL_SECTION)continue;
      for(const item of section.items||[])if(item.title&&item.description)knowledge.push({question:item.title,answer:item.description,link:'/faqs',source:'Published FAQ'});
      if(section.heading&&section.body&&/\?$/.test(section.heading))knowledge.push({question:section.heading,answer:section.body,link:'/faqs',source:'Published FAQ'});
    }
    if(settings.status==='fulfilled'&&settings.value)for(const section of settings.value.homepageSections||[]){
      if(section.enabled===false||section.type!=='faqs')continue;
      for(const item of section.items||[])if(item.title&&item.description)knowledge.push({question:item.title,answer:item.description,link:'/faqs',source:'Published homepage FAQ'});
    }
    // Return only contact fields, never expose the full settings document.
    const contact=settings.status==='fulfilled'&&settings.value?{siteName:settings.value.siteName,phone:settings.value.phone,email:settings.value.email,whatsapp:settings.value.whatsapp,address:settings.value.address,openingHours:settings.value.openingHours}:null;
    const data={courses:courses.status==='fulfilled'?courses.value as unknown as CourseData[]:[],knowledge,contact,catalogAvailable:courses.status==='fulfilled'};
    dataCache={data,expires:Date.now()+(data.catalogAvailable?30_000:5000)};return data;
  })();
  try{return await loading;}finally{loading=undefined;}
}
router.get('/status',async(_req,res,next)=>{try{const cfg=await config();sendSuccess(res,{enabled:cfg.enabled,collectUnanswered:cfg.collectUnanswered,engineVersion:ENGINE_VERSION});}catch(e){next(e);}});
router.post('/chat',limit,async(req,res,next)=>{
  try{
    const input=questionSchema.parse(req.body);
    const cfg=await config();if(!cfg.enabled)throw new AppError('The assistant is currently unavailable. Please contact the team.',503);
    const result=respond(input.message,input.context,await catalog());
    const expiresAt=new Date(Date.now()+90*86400000);
    const day=new Date().toISOString().slice(0,10);
    // Keep aggregate counts only; never persist the complete conversation or visitor IP.
    void ChatbotMetric.updateOne({day,intent:result.intent},{$inc:{count:1,unanswered:result.unanswered?1:0},$setOnInsert:{expiresAt}},{upsert:true}).catch(()=>{});
    if(result.unanswered&&input.shareUnanswered&&cfg.collectUnanswered){
      const question=redactQuestion(input.message);
      if(question!=='[Sensitive question omitted]'){
        const key=createHash('sha256').update(question.toLowerCase().replace(/\s+/g,' ').trim()).digest('hex');
        void ChatbotUnanswered.updateOne({key},{$inc:{count:1},$set:{expiresAt,resolved:false},$setOnInsert:{question}},{upsert:true}).catch(()=>{});
      }
    }
    return sendSuccess(res,result,'Assistant response');
  }catch(e){next(e);}
});
router.use('/admin',authenticate,authorizeRoles('Super Admin','Admin','Manager'));
// Lab uses the exact same engine, even when the public widget is disabled.
 // It does not write questions, metrics or conversation history.
router.post('/admin/preview',limit,async(req,res,next)=>{
  try{
    const input=questionSchema.parse(req.body);
    const data=await catalog();
    const started=Date.now();
    const result=respond(input.message,input.context,data);
    return sendSuccess(res,{...result,diagnostics:{engineVersion:ENGINE_VERSION,processingMs:Date.now()-started,courseCount:data.courses.length,knowledgeCount:data.knowledge.length,catalogAvailable:data.catalogAvailable}});
  }catch(e){next(e);}
});
router.get('/admin/overview',async(_req,res,next)=>{
  try{
    const [knowledge,unanswered,metrics,cfg]=await Promise.all([
      ChatbotKnowledge.find().sort({updatedAt:-1}).limit(500).lean(),
      ChatbotUnanswered.find().sort({resolved:1,count:-1,updatedAt:-1}).limit(100).select('-key').lean(),
      ChatbotMetric.aggregate([{$match:{day:{$gte:new Date(Date.now()-29*86400000).toISOString().slice(0,10)}}},{$group:{_id:'$intent',count:{$sum:'$count'},unanswered:{$sum:'$unanswered'}}},{$sort:{count:-1}}]),
      config(),
    ]);
    return sendSuccess(res,{knowledge,unanswered,metrics,config:cfg});
  }catch(e){next(e);}
});
router.post('/admin/knowledge',async(req,res,next)=>{try{
  if(await ChatbotKnowledge.countDocuments()>=500)throw new AppError('Knowledge limit reached (500). Remove an old entry first.',409);
  const item=await ChatbotKnowledge.create(knowledgeSchema.parse(req.body));dataCache=undefined;
  sendSuccess(res,item,'Answer added',201);
}catch(e){next(e);}});
router.put('/admin/knowledge/:id',async(req,res,next)=>{try{
  const item=await ChatbotKnowledge.findByIdAndUpdate(req.params.id,knowledgeSchema.parse(req.body),{new:true,runValidators:true});if(!item)throw new AppError('Answer not found',404);dataCache=undefined;sendSuccess(res,item);
}catch(e){next(e);}});
router.delete('/admin/knowledge/:id',async(req,res,next)=>{try{
  const item=await ChatbotKnowledge.findByIdAndDelete(req.params.id);if(!item)throw new AppError('Answer not found',404);dataCache=undefined;sendSuccess(res,{id:req.params.id});
}catch(e){next(e);}});
router.put('/admin/unanswered/:id',async(req,res,next)=>{try{
  const {resolved}=z.object({resolved:z.boolean()}).parse(req.body);
  const item=await ChatbotUnanswered.findByIdAndUpdate(req.params.id,{resolved},{new:true});if(!item)throw new AppError('Question not found',404);sendSuccess(res,item);
}catch(e){next(e);}});
router.delete('/admin/unanswered/:id',async(req,res,next)=>{try{const item=await ChatbotUnanswered.findByIdAndDelete(req.params.id);if(!item)throw new AppError('Question not found',404);sendSuccess(res,{id:req.params.id});}catch(e){next(e);}});
router.put('/admin/config',async(req,res,next)=>{try{
  const cfg=settingsSchema.parse(req.body);
  await ChatbotConfig.updateOne({key:'global'},{$set:cfg},{upsert:true});configCache=undefined;sendSuccess(res,await config());
}catch(e){next(e);}});
export default router;
