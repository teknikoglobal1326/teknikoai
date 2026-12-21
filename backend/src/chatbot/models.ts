import mongoose, { Schema } from 'mongoose';

const knowledgeSchema = new Schema({
  question: {type:String, required:true, maxlength:300},
  answer: {type:String, required:true, maxlength:1500},
  keywords: {type:[String], default:[]},
  language: {type:String, enum:['en','hi','hinglish'], default:'en'},
  link: {type:String, default:'', maxlength:250},
  active: {type:Boolean,default:true,index:true},
}, {timestamps:true, collection:'chatbot_knowledge'});
export const ChatbotKnowledge=mongoose.model('ChatbotKnowledge',knowledgeSchema);

const unansweredSchema=new Schema({
  key:{type:String,required:true,unique:true},
  question:{type:String,required:true,maxlength:280},
  count:{type:Number,default:1},
  resolved:{type:Boolean,default:false,index:true},
  expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}},
},{timestamps:true,collection:'chatbot_unanswered'});
export const ChatbotUnanswered=mongoose.model('ChatbotUnanswered',unansweredSchema);

const metricSchema=new Schema({
  day:{type:String,required:true},
  intent:{type:String,required:true},
  count:{type:Number,default:0},
  unanswered:{type:Number,default:0},
  expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}},
},{collection:'chatbot_metrics'});
metricSchema.index({day:1,intent:1},{unique:true});
export const ChatbotMetric=mongoose.model('ChatbotMetric',metricSchema);

const configSchema=new Schema({
  key:{type:String,required:true,unique:true},
  enabled:{type:Boolean,default:true},
  collectUnanswered:{type:Boolean,default:true},
},{timestamps:true,collection:'chatbot_config'});
export const ChatbotConfig=mongoose.model('ChatbotConfig',configSchema);
