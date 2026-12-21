import {answer,type Context,type Reply,type Course,type Knowledge,type Contact} from './engine';

/**
 * TeknikoAI's own deterministic knowledge engine.
 * Responses use only the built-in intent/retrieval engine and its supplied
 * course/FAQ/contact data. No external inference runtime or network requests.
 */
export const ENGINE_VERSION='3.1';
export type Data={courses:Course[];knowledge:Knowledge[];contact:Contact|null;catalogAvailable:boolean};
export type Generation={mode:'retrieval';reason:'grounded'|'needs_review'};
export type V3Reply=Reply & {generation:Generation};

export function respond(message:string,prior:Context,data:Data):V3Reply{
 const result=answer(message,prior,data);
 return {...result,generation:{mode:'retrieval',reason:result.unanswered?'needs_review':'grounded'}};
}
