import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';
import { audioNameSchema, ownedPath, postSchema, profileSchema } from './community-schemas';
import { api, auth, publicProfile, signed, type Profile } from './community.server';
export type { Profile } from './community.server';
export type Media = { path: string; type: 'image'|'audio'|'video'; name: string; url?: string };
export type JsonValue = string | number | boolean | null | { [key: string]: JsonValue | undefined } | JsonValue[];
async function signedPublicMedia(path: string, ownerId: string): Promise<string | undefined> {
 if(!ownedPath(path,ownerId))return undefined;
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data,error}=await supabaseAdmin.storage.from('blog-media').createSignedUrl(path,3600);
 if(error||!data?.signedUrl)return undefined;
 return data.signedUrl;
}
async function apiAll<T>(path: string, token: string): Promise<T[]> {
 const base=path.replace('limit=100','limit=1000');
 const separator=base.includes('?')?'&':'?';
 const rows:T[]=[];let offset=0;
 while(true){const page=await api(`${base}${separator}offset=${offset}`,'GET',undefined,token) as T[];rows.push(...page);if(page.length<1000)break;offset+=1000;}
 return rows;
}
export type AccountActivityEvent = {
 id: string;
 event_type: string;
 event_data: Record<string, JsonValue>;
 created_at: string;
 city: string | null;
 state: string | null;
 country: string | null;
 device: string | null;
 operating_system: string | null;
 browser: string | null;
};
export const getAccountActivity = createServerFn({method:'GET'}).handler(async()=>{
 const u=await auth();
 const rows: AccountActivityEvent[]=[]; let offset=0; const pageSize=1000;
 while(true){const page=await api(`/rest/v1/account_activity?select=id,event_type,event_data,created_at,city,state,country,device,operating_system,browser&order=created_at.desc&offset=${offset}&limit=${pageSize}`,'GET',undefined,u.token) as AccountActivityEvent[]; rows.push(...page); if(page.length<pageSize)break; offset+=pageSize;}
 return rows;
});
export const recordAccountSession = createServerFn({method:'POST'})
 .inputValidator((v:unknown)=>z.object({device:z.string().min(1).max(80),operatingSystem:z.string().min(1).max(80),browser:z.string().min(1).max(80)}).parse(v))
 .handler(async({data})=>{
  const u=await auth();
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {error}=await supabaseAdmin.from('account_activity').insert({
   user_id:u.id,event_type:'session_started',
   device:data.device,operating_system:data.operatingSystem,browser:data.browser
  });
  if(error)throw new Error('Account Session Could Not Be Recorded.');
  return {ok:true};
 });

export const recordAccountSecurityEvent = createServerFn({method:'POST'})
 .inputValidator((v:unknown)=>z.object({eventType:z.enum(['email_change_requested','password_changed','privacy_settings_changed'])}).parse(v))
 .handler(async({data})=>{
  const u=await auth();
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {error}=await supabaseAdmin.from('account_activity').insert({user_id:u.id,event_type:data.eventType,event_data:{source:'account_settings'}});
  if(error)throw new Error('The Security Activity Could Not Be Recorded.');
  return {ok:true};
 });
export const getProfile = createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid()}).parse(v)).handler(({data})=>publicProfile(data.id));
export const getPinnedProfiles = createServerFn({method:'GET'}).handler(async()=>{
 const rows: {id:string;username:string}[]=await api('/rest/v1/profiles?username=in.(SheikhSanawar,GamerOwlen,KREYSETCompany)&select=id,username');
 const order=['SheikhSanawar','GamerOwlen','KREYSETCompany'];
 const profiles=await Promise.all(rows.map(async row=>{
  const profile=await publicProfile(row.id);
  if(!profile || profile.badge!=='Verified') return null;
  return profile;
 }));
 return profiles.filter(p=>p!==null).sort((a,b)=>order.indexOf(a.username)-order.indexOf(b.username));
});
export const saveProfile = createServerFn({method:'POST'}).inputValidator((v:unknown)=>profileSchema.parse(v)).handler(async({data})=>{
 const u=await auth();
 if(data.avatar_path && !ownedPath(data.avatar_path,u.id)) throw new Error('Invalid Profile Photo.');
 const updated = await api(`/rest/v1/profiles?id=eq.${u.id}&select=id,name,username,bio,avatar_path`,'PATCH',data,u.token) as {id:string;name:string;username:string;bio:string|null;avatar_path:string|null}[];
 if(!Array.isArray(updated) || updated.length !== 1 || updated[0]?.id !== u.id) {
  throw new Error('Your Profile Was Not Saved. Your Account Profile Record Is Missing. Please Sign Out And Create A New Account, Or Contact Support.');
 }
 return {ok:true,profile:updated[0]};
});
export const publishPost = createServerFn({method:'POST'}).inputValidator((v:unknown)=>postSchema.parse(v)).handler(async({data})=>{
 const u=await auth(); if(data.media.some(m=>!ownedPath(m.path,u.id))) throw new Error('Invalid Media File.');
 const slug=`post-${crypto.randomUUID()}`;
 await api('/rest/v1/blog_posts','POST',{...data,slug,author_id:u.id,excerpt:data.body.slice(0,240),status:'published',published_at:new Date().toISOString()},u.token); return {slug};
});
export const updatePost = createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),title:z.string().trim().min(1).max(180),body:z.string().trim().max(20000),code:z.string().max(20000),media:z.array(z.object({path:z.string().max(300),type:z.enum(['image','audio','video']),name:z.string().max(100)})).max(8),tags:z.array(z.string().trim().regex(/^[A-Za-z0-9_-]{1,40}$/)).max(10)}).parse(v)).handler(async({data})=>{
 const u=await auth();
 if(data.media.some(m=>!ownedPath(m.path,u.id))) throw new Error('Invalid Media File.');
 const existing=await api(`/rest/v1/blog_posts?id=eq.${data.id}&author_id=eq.${u.id}&status=eq.published&select=id,media`,'GET',undefined,u.token);
 if(!existing[0])throw new Error('This Post Could Not Be Updated. Check That You Are Signed In With The Account That Published It.');
 const hasMedia=data.media.length>0;
 if(!data.body.trim()&&!data.code.trim()&&!hasMedia)throw new Error('Add Text, Code, Or Media Before Saving.');
 const rows=await api(`/rest/v1/blog_posts?id=eq.${data.id}&author_id=eq.${u.id}&status=eq.published&select=id`,'PATCH',{title:data.title,body:data.body,code:data.code,media:data.media,tags:[...new Set(data.tags)],excerpt:data.body.slice(0,240)},u.token);
 if(!Array.isArray(rows)||rows.length!==1)throw new Error('This Post Could Not Be Updated. Please Try Again.');
 const retained=new Set(data.media.map(m=>m.path));const removed=((existing[0].media??[]) as Media[]).filter(m=>ownedPath(m.path,u.id)&&!retained.has(m.path)).map(m=>m.path);if(removed.length){const {supabaseAdmin}=await import('@/integrations/supabase/client.server');await supabaseAdmin.storage.from('blog-media').remove(removed).catch(()=>({error:new Error('Cleanup Failed')}));}
 return {ok:true};
});
export const getInteractions = createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({postId:z.string().uuid()}).parse(v)).handler(async({data})=>{
 const caller=await auth();

 const likes=await api(`/rest/v1/post_likes?post_id=eq.${data.postId}&select=user_id`,'GET',undefined,caller.token);
 const comments=await api(`/rest/v1/post_comments?post_id=eq.${data.postId}&select=*&order=created_at`,'GET',undefined,caller.token);
 return {likes:likes.map((v:{user_id:string})=>v.user_id) as string[],comments:await Promise.all(comments.map(async(c:{id:string;user_id:string;body:string;created_at:string})=>({...c,profile:await publicProfile(c.user_id)})))};
});
export const interact = createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({kind:z.literal('like'),id:z.string().uuid(),remove:z.boolean()}).parse(v)).handler(async({data})=>{
 const u=await auth();
 await api(`/rest/v1/post_likes${data.remove?`?post_id=eq.${data.id}&user_id=eq.${u.id}`:''}`,data.remove?'DELETE':'POST',data.remove?undefined:{post_id:data.id,user_id:u.id},u.token);return {ok:true};
});
export const addComment = createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({postId:z.string().uuid(),body:z.string().trim().min(1).max(2000)}).parse(v)).handler(async({data})=>{
 const u=await auth();await api('/rest/v1/post_comments','POST',{post_id:data.postId,user_id:u.id,body:data.body},u.token);return {ok:true};
});
export const deleteComment = createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid()}).parse(v)).handler(async({data})=>{const u=await auth(); await api(`/rest/v1/post_comments?id=eq.${data.id}&user_id=eq.${u.id}`,'DELETE',undefined,u.token);return {ok:true};});
export const getAccountAudios=createServerFn({method:'GET'}).handler(async()=>{const u=await auth();const rows=await api('/rest/v1/account_audios?select=*&order=created_at', 'GET',undefined,u.token);const raw=u.user.user_metadata?.['audio_cover_paths'];const covers=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw as Record<string,unknown>:{};return Promise.all(rows.map(async(r:{id:string;name:string;caption?:string;path:string})=>{const coverPath=covers[r.id];const cover_url=typeof coverPath==='string'&&ownedPath(coverPath,u.id)?await signed(coverPath,'blog-media',u.token).catch(()=>undefined):undefined;return {...r,url:await signed(r.path,'account-audio',u.token),cover_url};}));});
export const saveAccountAudio=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({name:audioNameSchema,caption:z.string().trim().max(500).default(''),path:z.string().max(300)}).parse(v)).handler(async({data})=>{const u=await auth();if(!ownedPath(data.path,u.id))throw new Error('Invalid Audio File.');await api('/rest/v1/account_audios','POST',{...data,user_id:u.id},u.token);return {ok:true};});
export const renameAccountAudio=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),name:audioNameSchema,caption:z.string().trim().max(500).optional()}).parse(v)).handler(async({data})=>{const u=await auth();await api(`/rest/v1/account_audios?id=eq.${data.id}&user_id=eq.${u.id}`,'PATCH',{name:data.name,...(data.caption!==undefined?{caption:data.caption}:{})},u.token);return {ok:true};});
export const removeAccountAudio=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid()}).parse(v)).handler(async({data})=>{const u=await auth();const rows=await api(`/rest/v1/account_audios?id=eq.${data.id}&user_id=eq.${u.id}`,'GET',undefined,u.token);if(rows[0]){await api('/storage/v1/object/account-audio','DELETE',{prefixes:[rows[0].path]},u.token);await api(`/rest/v1/account_audios?id=eq.${data.id}&user_id=eq.${u.id}`,'DELETE',undefined,u.token);}return {ok:true};});
export const resolveMedia=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({postId:z.string().uuid()}).parse(v)).handler(async({data}):Promise<Media[]>=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:post,error}=await supabaseAdmin.from('blog_posts').select('media,author_id').eq('id',data.postId).eq('status','published').maybeSingle();
 if(error||!post)return [];
 const ownerId=post.author_id as string;
 const media=await Promise.all(((post.media??[]) as Media[]).filter(m=>m.type==='image'||m.type==='video').map(async m=>{const url=await signedPublicMedia(m.path,ownerId);return url?{...m,url}:null;}));
 return media.flatMap(m=>m?[m]:[]);
});
export const resolveQuestionMedia=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({questionId:z.string().uuid()}).parse(v)).handler(async({data}):Promise<Media[]>=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:question,error}=await supabaseAdmin.from('questions').select('media,author_id').eq('id',data.questionId).maybeSingle();
 if(error||!question)return [];
 const ownerId=question.author_id as string;
 const media=await Promise.all(((question.media??[]) as Media[]).filter(m=>m.type==='image'||m.type==='video').map(async m=>{const url=await signedPublicMedia(m.path,ownerId);return url?{...m,url}:null;}));
 return media.flatMap(m=>m?[m]:[]);
});
export type Notice = { id: string; kind: 'like'|'comment'|'friend_request'|'friend_accepted'|'message'|'call'|'moderation'|'site_update'; read: boolean; created_at: string; message: string|null; post_slug: string|null; post_title: string|null; actor: Profile|null };
export const getNotifications=createServerFn({method:'GET'}).handler(async():Promise<Notice[]>=>{const u=await auth();const [rows,updates,reads]=await Promise.all([
 api('/rest/v1/notifications?select=*&order=created_at.desc&limit=50','GET',undefined,u.token),
 api('/rest/v1/site_updates?select=id,version,title,message,created_at&order=created_at.desc&limit=50','GET',undefined,u.token),
 api(`/rest/v1/site_update_reads?user_id=eq.${u.id}&select=update_id`,'GET',undefined,u.token)
 ]);
 const seen=new Set((reads as {update_id:string}[]).map(r=>r.update_id));
 const activity=await Promise.all(rows.filter((n:{kind:string})=>n.kind!=='follow').map(async(n:{id:string;kind:Notice['kind'];read:boolean;created_at:string;message:string|null;post_id:string|null;actor_id:string})=>{const post=n.post_id?(await api(`/rest/v1/blog_posts?id=eq.${n.post_id}&select=slug,title`,'GET',undefined,u.token))[0]:null;return {id:n.id,kind:n.kind,read:n.read,created_at:n.created_at,message:n.message,post_slug:post?.slug??null,post_title:post?.title??null,actor:await publicProfile(n.actor_id)};}));
 const announcements=(updates as {id:string;version:string;title:string;message:string;created_at:string}[]).map(update=>({id:`site-update-${update.id}`,kind:'site_update' as const,read:seen.has(update.id),created_at:update.created_at,message:`${update.title}: ${update.message}`,post_slug:null,post_title:null,actor:null}));
 return [...activity,...announcements].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)).slice(0,100);
});
export const markNotificationsRead=createServerFn({method:'POST'}).handler(async()=>{const u=await auth();await api(`/rest/v1/notifications?user_id=eq.${u.id}&read=eq.false`,'PATCH',{read:true},u.token);const [updates,reads]=await Promise.all([api('/rest/v1/site_updates?select=id','GET',undefined,u.token),api(`/rest/v1/site_update_reads?user_id=eq.${u.id}&select=update_id`,'GET',undefined,u.token)]);const seen=new Set((reads as {update_id:string}[]).map(r=>r.update_id));const missing=(updates as {id:string}[]).filter(r=>!seen.has(r.id)).map(r=>({update_id:r.id,user_id:u.id}));if(missing.length)await api('/rest/v1/site_update_reads','POST',missing,u.token);return {ok:true};});
export type FullProfile = Profile & { posts: { id: string; slug: string; title: string; excerpt?: string | null; body?: string | null; media?: Media[]; published_at: string }[] };
export const getFullProfile=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({username:z.string().min(1).max(40).regex(/^[A-Za-z0-9_]+$/)}).parse(v)).handler(async({data}):Promise<FullProfile|null>=>{
 const caller=await auth().catch(() => null);

 const rows: {id:string}[]=await api(`/rest/v1/profiles?username=ilike.${encodeURIComponent(data.username)}&select=id&limit=1`,'GET',undefined,caller?.token);const row=rows[0];if(!row)return null;
 const profile=await publicProfile(row.id);if(!profile)return null;
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:postsData,error:postsError}=await supabaseAdmin.from('blog_posts').select('id,slug,title,excerpt,body,media,published_at,author_id').eq('author_id',row.id).eq('status','published').lte('published_at',new Date().toISOString()).order('published_at',{ascending:false});
 if(postsError)throw new Error('Profile Posts Could Not Be Loaded.');
 const posts=(postsData??[]) as unknown as FullProfile['posts'];
 const withMedia=await Promise.all(posts.map(async post=>{const media=await Promise.all((post.media??[]).filter(m=>m.type==='image').map(async m=>{const url=await signedPublicMedia(m.path,row.id);return url?{...m,url}:null;}));return {...post,media:media.flatMap(m=>m?[m]:[])};}));
 return {...profile,posts:withMedia};
});
export const getMembers=createServerFn({method:'GET'}).handler(async()=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data,error}=await supabaseAdmin.from('profiles').select('id,username').order('created_at',{ascending:true}).limit(500);
 if(error)throw new Error('Community Members Could Not Be Loaded.');
 const pinned=new Set(['sheikhsanawar','gamerowlen','kreysetcompany']);
 const remaining=(data??[]).filter(row=>!pinned.has(row.username.toLowerCase()));
 const all=await Promise.all(remaining.map(r=>publicProfile(r.id)));
 return all.filter((p):p is Profile=>p!==null);
});

export type QuestionSummary = { id:string; slug:string; title:string; body:string; category:string; tags:string[]; media:Media[]; created_at:string; updated_at:string; author_id:string; author:Profile|null; answer_count:number };
export type QuestionAnswer = { id:string; question_id:string; body:string; created_at:string; updated_at:string; author_id:string; author:Profile|null };
export const getQuestions=createServerFn({method:'GET'}).handler(async():Promise<QuestionSummary[]>=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:rows,error}=await supabaseAdmin.from('questions').select('*').order('created_at',{ascending:false}).limit(500);
 if(error)throw new Error('Questions Could Not Be Loaded.');
 const ids=(rows??[]).map(q=>q.id);
 const {data:answers,error:answerError}=ids.length?await supabaseAdmin.from('question_answers').select('question_id').in('question_id',ids):{data:[],error:null};
 if(answerError)throw new Error('Question Counts Could Not Be Loaded.');
 const counts=new Map<string,number>();for(const row of answers??[])counts.set(row.question_id,(counts.get(row.question_id)||0)+1);
 const questionRows=(rows??[]) as unknown as Omit<QuestionSummary,'author'|'answer_count'>[];
 return Promise.all(questionRows.map(async q=>({...q,author:await publicProfile(q.author_id),answer_count:counts.get(q.id)||0})));
});
export const getQuestion=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({slug:z.string().regex(/^[a-z0-9-]{1,140}$/)}).parse(v)).handler(async({data}):Promise<(QuestionSummary&{answers:QuestionAnswer[]})|null>=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:questionRow,error}=await supabaseAdmin.from('questions').select('*').eq('slug',data.slug).maybeSingle();
 if(error)throw new Error('Question Could Not Be Loaded.');
 if(!questionRow)return null;
 const q=questionRow as unknown as Omit<QuestionSummary,'author'|'answer_count'>;
 const {data:answers,error:answerError}=await supabaseAdmin.from('question_answers').select('id,question_id,body,created_at,updated_at,author_id').eq('question_id',q.id).order('created_at',{ascending:true});
 if(answerError)throw new Error('Answers Could Not Be Loaded.');
 const answerRows=(answers??[]) as unknown as Omit<QuestionAnswer,'author'>[];
 return {...q,author:await publicProfile(q.author_id),answer_count:answerRows.length,answers:await Promise.all(answerRows.map(async a=>({...a,author:await publicProfile(a.author_id)})))};
});
export const createQuestion=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({title:z.string().trim().min(8).max(180),body:z.string().trim().min(10).max(12000),category:z.string().trim().min(1).max(80).default('General'),media:z.array(z.object({path:z.string().max(300),type:z.enum(['image','audio','video']),name:z.string().max(100)})).max(8).default([]),tags:z.array(z.string().trim().regex(/^[A-Za-z0-9_-]{1,40}$/)).max(10).default([])}).parse(v)).handler(async({data})=>{
 const u=await auth();if(data.media.some(m=>!ownedPath(m.path,u.id)))throw new Error('Invalid Media File.');const base=data.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100)||'question';const slug=`${base}-${crypto.randomUUID().slice(0,8)}`;
 const rows=await api('/rest/v1/questions','POST',{slug,title:data.title,body:data.body,category:data.category,media:data.media,tags:[...new Set(data.tags)],author_id:u.id},u.token);return {slug,id:rows[0].id};
});
export const updateQuestion=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),title:z.string().trim().min(8).max(180),body:z.string().trim().min(10).max(12000),category:z.string().trim().min(1).max(80),media:z.array(z.object({path:z.string().max(300),type:z.enum(['image','audio','video']),name:z.string().max(100)})).max(8),tags:z.array(z.string().trim().regex(/^[A-Za-z0-9_-]{1,40}$/)).max(10)}).parse(v)).handler(async({data})=>{
 const u=await auth();
 if(data.media.some(m=>!ownedPath(m.path,u.id)))throw new Error('Invalid Media File.');
 const existing=await api(`/rest/v1/questions?id=eq.${data.id}&author_id=eq.${u.id}&select=id,media`,'GET',undefined,u.token);if(!existing[0])throw new Error('This Question Could Not Be Updated. Check That You Are Signed In With The Account That Published It.');
 const rows=await api(`/rest/v1/questions?id=eq.${data.id}&author_id=eq.${u.id}&select=id`,'PATCH',{title:data.title,body:data.body,category:data.category,media:data.media,tags:[...new Set(data.tags)],updated_at:new Date().toISOString()},u.token);
 if(!Array.isArray(rows)||rows.length!==1)throw new Error('This Question Could Not Be Updated. Check That You Are Signed In With The Account That Published It.');
 const retained=new Set(data.media.map(m=>m.path));const removed=((existing[0].media??[]) as Media[]).filter(m=>ownedPath(m.path,u.id)&&!retained.has(m.path)).map(m=>m.path);if(removed.length){const {supabaseAdmin}=await import('@/integrations/supabase/client.server');await supabaseAdmin.storage.from('blog-media').remove(removed).catch(()=>({error:new Error('Cleanup Failed')}));}
 return {ok:true};
});
export const updateAnswer=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),body:z.string().trim().min(2).max(8000)}).parse(v)).handler(async({data})=>{
 const u=await auth();
 const rows=await api(`/rest/v1/question_answers?id=eq.${data.id}&author_id=eq.${u.id}&select=id`,'PATCH',{body:data.body,updated_at:new Date().toISOString()},u.token);
 if(!Array.isArray(rows)||rows.length!==1)throw new Error('This Answer Could Not Be Updated. Check That You Are Signed In With The Account That Published It.');
 return {ok:true};
});
export const createAnswer=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({questionId:z.string().uuid(),body:z.string().trim().min(2).max(8000)}).parse(v)).handler(async({data})=>{
 const u=await auth();
 const question=await api(`/rest/v1/questions?id=eq.${data.questionId}&select=author_id&limit=1`,'GET',undefined,u.token);
 if(!question[0])throw new Error('This Question Could Not Be Found.');
 if(question[0].author_id===u.id)throw new Error('You Cannot Answer Your Own Question. Other Community Members Can Answer It.');
 const rows=await api('/rest/v1/question_answers','POST',{question_id:data.questionId,body:data.body,author_id:u.id},u.token);return {id:rows[0].id};
});
export const getDeveloperAccess=createServerFn({method:'GET'}).handler(async()=>{
 const u=await auth();
 const rows=await api(`/rest/v1/developer_settings_access?user_id=eq.${u.id}&select=user_id&limit=1`,'GET',undefined,u.token);
 return {allowed:Array.isArray(rows)&&rows.length===1};
});
export const ensureSiteUpdate=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({version:z.string().min(1).max(30),title:z.string().min(1).max(160),message:z.string().min(1).max(2000)}).parse(v)).handler(async({data})=>{
 const u=await auth();if(u.id!=='a30f2156-5ded-4d60-8604-b2a24f48d57d')throw new Error('Not Allowed.');
 const found=await api(`/rest/v1/site_updates?version=eq.${encodeURIComponent(data.version)}&select=id&limit=1`,'GET',undefined,u.token);if(found.length)return {created:false};
 await api('/rest/v1/site_updates','POST',data,u.token);return {created:true};
});

export type ActivityItem = {id:string;type:'post'|'question'|'answer'|'comment';title:string;body:string;slug?:string;created_at:string;parent_id?:string};
export const getMyActivity=createServerFn({method:'GET'}).handler(async()=>{
 const u=await auth();
 const [posts,questions,answers,comments,qnaComments]=await Promise.all([
  apiAll(`/rest/v1/blog_posts?author_id=eq.${u.id}&select=id,slug,title,body,created_at&order=created_at.desc&limit=100`,u.token),
  apiAll(`/rest/v1/questions?author_id=eq.${u.id}&select=id,slug,title,body,created_at&order=created_at.desc&limit=100`,u.token),
  apiAll(`/rest/v1/question_answers?author_id=eq.${u.id}&select=id,question_id,body,created_at&order=created_at.desc&limit=100`,u.token),
  apiAll(`/rest/v1/post_comments?user_id=eq.${u.id}&select=id,post_id,body,created_at&order=created_at.desc&limit=100`,u.token),
  apiAll(`/rest/v1/content_comments?user_id=eq.${u.id}&select=id,content_type,content_id,body,created_at&order=created_at.desc&limit=100`,u.token)
 ]);
 const answerItems=await Promise.all((answers as {id:string;question_id:string;body:string;created_at:string}[]).map(async a=>{const q=await api(`/rest/v1/questions?id=eq.${a.question_id}&select=slug,title&limit=1`,'GET',undefined,u.token);return {id:a.id,type:'answer' as const,title:q[0]?.title||'Answer',body:a.body,slug:q[0]?.slug,created_at:a.created_at,parent_id:a.question_id};}));
 const commentItems=await Promise.all((comments as {id:string;post_id:string;body:string;created_at:string}[]).map(async a=>{const p=await api(`/rest/v1/blog_posts?id=eq.${a.post_id}&select=slug,title&limit=1`,'GET',undefined,u.token);return {id:a.id,type:'comment' as const,title:p[0]?.title||'Comment',body:a.body,slug:p[0]?.slug,created_at:a.created_at,parent_id:a.post_id};}));
 const qnaCommentItems=await Promise.all((qnaComments as {id:string;content_type:string;content_id:string;body:string;created_at:string}[]).map(async a=>{const table=a.content_type==='question'?'questions':'question_answers';const target=await api(`/rest/v1/${table}?id=eq.${a.content_id}&select=question_id&limit=1`,'GET',undefined,u.token);const questionId=a.content_type==='question'?a.content_id:target[0]?.question_id;const q=questionId?await api(`/rest/v1/questions?id=eq.${questionId}&select=slug,title&limit=1`,'GET',undefined,u.token):[];return {id:a.id,type:'comment' as const,title:q[0]?.title||'Q&A Comment',body:a.body,slug:q[0]?.slug,created_at:a.created_at,parent_id:a.content_id};}));
 return [
  ...(posts as {id:string;slug:string;title:string;body:string;created_at:string}[]).map(x=>({...x,type:'post' as const})),
  ...(questions as {id:string;slug:string;title:string;body:string;created_at:string}[]).map(x=>({...x,type:'question' as const})),
  ...answerItems,...commentItems,...qnaCommentItems
 ].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
});
export const deleteMyActivity=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),type:z.enum(['post','question','answer','comment'])}).parse(v)).handler(async({data})=>{
 const u=await auth();
 if(data.type==='post') await api(`/rest/v1/blog_posts?id=eq.${data.id}&author_id=eq.${u.id}`,'DELETE',undefined,u.token);
 if(data.type==='question'){
  const rows=await api(`/rest/v1/questions?id=eq.${data.id}&author_id=eq.${u.id}&select=id`,'GET',undefined,u.token);
  if(rows[0])await api(`/rest/v1/questions?id=eq.${data.id}&author_id=eq.${u.id}`,'DELETE',undefined,u.token);
 }
 if(data.type==='answer') await api(`/rest/v1/question_answers?id=eq.${data.id}&author_id=eq.${u.id}`,'DELETE',undefined,u.token);
 if(data.type==='comment'){
  await api(`/rest/v1/post_comments?id=eq.${data.id}&user_id=eq.${u.id}`,'DELETE',undefined,u.token);
  await api(`/rest/v1/content_comments?id=eq.${data.id}&user_id=eq.${u.id}`,'DELETE',undefined,u.token);
 }
 return {ok:true};
});
export const updateMyAnswer=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),body:z.string().trim().min(2).max(8000)}).parse(v)).handler(async({data})=>{
 const u=await auth();const rows=await api(`/rest/v1/question_answers?id=eq.${data.id}&author_id=eq.${u.id}&select=id`,'PATCH',{body:data.body},u.token);
 if(!rows.length)throw new Error('Answer Not Found Or Not Owned By This Account.');return {ok:true};
});
export const updateMyQuestion=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),title:z.string().trim().min(8).max(180),body:z.string().trim().min(10).max(12000)}).parse(v)).handler(async({data})=>{
 const u=await auth();const rows=await api(`/rest/v1/questions?id=eq.${data.id}&author_id=eq.${u.id}&select=id`,'PATCH',{title:data.title,body:data.body},u.token);
 if(!rows.length)throw new Error('Question Not Found Or Not Owned By This Account.');return {ok:true};
});
export const reportCommunityContent=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({type:z.enum(['post','question','answer','comment']),id:z.string().uuid(),reason:z.string().trim().min(5).max(1000)}).parse(v)).handler(async({data})=>{
 const u=await auth();
 const table=data.type==='post'?'blog_posts':data.type==='question'?'questions':data.type==='answer'?'question_answers':'post_comments';
 let found=await api(`/rest/v1/${table}?id=eq.${data.id}&select=id&limit=1`,'GET',undefined,u.token);
 if(data.type==='comment'&&!found[0])found=await api(`/rest/v1/content_comments?id=eq.${data.id}&select=id&limit=1`,'GET',undefined,u.token);
 if(!found[0])throw new Error('The Reported Content Could Not Be Found.');
 await api('/rest/v1/content_reports','POST',{reporter_id:u.id,content_type:data.type,content_id:data.id,reason:data.reason},u.token);return {ok:true};
});
export type MyLikedContent = { id: string; type: 'post'|'question'|'answer'; title: string; slug: string; created_at: string };
export const getMyLikedContent = createServerFn({method:'GET'}).handler(async():Promise<MyLikedContent[]>=>{
 const u=await auth();
 const [postLikes,otherLikes]=await Promise.all([
  apiAll(`/rest/v1/post_likes?user_id=eq.${u.id}&select=post_id,created_at&order=created_at.desc&limit=100`,u.token),
  apiAll(`/rest/v1/content_likes?user_id=eq.${u.id}&select=content_type,content_id,created_at&order=created_at.desc&limit=100`,u.token)
 ]);
 const posts=await Promise.all((postLikes as {post_id:string;created_at:string}[]).map(async like=>{
  const rows=await api(`/rest/v1/blog_posts?id=eq.${like.post_id}&select=id,title,slug&limit=1`,'GET',undefined,u.token);
  const post=rows[0];return post?{id:post.id,type:'post' as const,title:post.title,slug:post.slug,created_at:like.created_at}:null;
 }));
 const others=await Promise.all((otherLikes as {content_type:'question'|'answer';content_id:string;created_at:string}[]).map(async like=>{
  const table=like.content_type==='question'?'questions':'question_answers';
  const columns=like.content_type==='question'?'id,slug,title':'id,question_id';
  const rows=await api(`/rest/v1/${table}?id=eq.${like.content_id}&select=${columns}&limit=1`,'GET',undefined,u.token);
  const item=rows[0];if(!item)return null;
  if(like.content_type==='question')return {id:item.id,type:'question' as const,title:item.title,slug:item.slug,created_at:like.created_at};
  const parent=await api(`/rest/v1/questions?id=eq.${item.question_id}&select=slug,title&limit=1`,'GET',undefined,u.token);
  return parent[0]?{id:item.id,type:'answer' as const,title:parent[0].title,slug:parent[0].slug,created_at:like.created_at}:null;
 }));
 return [...posts,...others].filter((item):item is MyLikedContent=>item!==null).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
});
export type MyContentReport = { id: string; content_type: 'post'|'question'|'answer'|'comment'; content_id: string; reason: string; status: 'open'|'reviewing'|'resolved'|'dismissed'; created_at: string };
export const getMyContentReports = createServerFn({method:'GET'}).handler(async():Promise<MyContentReport[]>=>{
 const u=await auth();
 return apiAll(`/rest/v1/content_reports?reporter_id=eq.${u.id}&select=id,content_type,content_id,reason,status,created_at&order=created_at.desc&limit=100`,u.token);
});
export const getHotboard=createServerFn({method:'GET'}).handler(async()=>{
 const caller=await auth();

 const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
 const { data: rows, error } = await supabaseAdmin.from('hotboard_today').select('*').gt('score',0).order('score',{ascending:false}).limit(100);
 if(error) throw new Error('Community Rankings Could Not Be Loaded.');
 const ranked = (rows ?? [])
  .filter((row) => row.id && row.content_type && row.slug && row.title)
  .map((row) => ({
   ...row,
   id: row.id!,
   content_type: row.content_type as 'post'|'question'|'answer',
   slug: row.slug!,
   title: row.title!,
   views: Number(row.views ?? 0),
   dwell_seconds: Number(row.dwell_seconds ?? 0),
   likes: Number(row.likes ?? 0),
   comments: Number(row.comments ?? 0),
   score: Number(row.score ?? 0),
  }));
 const items = await Promise.all(ranked.map(async ({author_id,...row})=>({...row,author:author_id?await publicProfile(author_id):null})));
 const totals=new Map<string,{author_id:string;score:number;items:number}>();
 for(const item of ranked){if(!item.author_id)continue;const current=totals.get(item.author_id)||{author_id:item.author_id,score:0,items:0};current.score+=Number(item.score)||0;current.items+=1;totals.set(item.author_id,current);}
 const profiles = await Promise.all([...totals.values()].sort((a,b)=>b.score-a.score).slice(0,10).map(async row => {
  const profile = await publicProfile(row.author_id);
  return profile ? { profile, score: row.score, items: row.items } : null;
 }));
 return {items:items.slice(0,10),profiles:profiles.filter((entry): entry is NonNullable<typeof entry> => entry !== null)};
});
export const getUserPreferences=createServerFn({method:'GET'}).handler(async()=>{
 const u=await auth();const access=await api(`/rest/v1/developer_settings_access?user_id=eq.${u.id}&select=user_id&limit=1`,'GET',undefined,u.token);if(!access[0])return null;const rows=await api(`/rest/v1/user_preferences?user_id=eq.${u.id}&select=*&limit=1`,'GET',undefined,u.token);return rows[0]||null;
});
export const saveUserPreferences=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({palette:z.enum(['default','ocean','forest','sunset','mono']),animations:z.boolean(),background_animations:z.boolean(),wallpaper:z.enum(['default','soft-grid','stars','gradient']),country:z.string().max(80).nullable(),state:z.string().max(80).nullable(),city:z.string().max(80).nullable(),gender:z.string().max(40).nullable()}).parse(v)).handler(async({data})=>{
 const u=await auth();const access=await api(`/rest/v1/developer_settings_access?user_id=eq.${u.id}&select=user_id&limit=1`,'GET',undefined,u.token);if(!access[0])throw new Error('Developer Settings Access Is Restricted.');const existing=await api(`/rest/v1/user_preferences?user_id=eq.${u.id}&select=user_id&limit=1`,'GET',undefined,u.token);if(existing[0])await api(`/rest/v1/user_preferences?user_id=eq.${u.id}`,'PATCH',{...data,updated_at:new Date().toISOString()},u.token);else await api('/rest/v1/user_preferences','POST',{...data,user_id:u.id},u.token);return {ok:true};
});

export const getQnAInteractions=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({type:z.enum(['question','answer']),id:z.string().uuid()}).parse(v)).handler(async({data})=>{
 const caller=await auth();

 const [likes,comments]=await Promise.all([
  api(`/rest/v1/content_likes?content_type=eq.${data.type}&content_id=eq.${data.id}&select=user_id`),
  api(`/rest/v1/content_comments?content_type=eq.${data.type}&content_id=eq.${data.id}&select=id,user_id,body,created_at&order=created_at.asc`)
 ]);
 return {likes:(likes as {user_id:string}[]).map(x=>x.user_id),comments:await Promise.all((comments as {id:string;user_id:string;body:string;created_at:string}[]).map(async x=>({...x,profile:await publicProfile(x.user_id)})))};
});
export const toggleQnALike=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({type:z.enum(['question','answer']),id:z.string().uuid(),remove:z.boolean()}).parse(v)).handler(async({data})=>{
 const u=await auth();
 if(data.remove)await api(`/rest/v1/content_likes?content_type=eq.${data.type}&content_id=eq.${data.id}&user_id=eq.${u.id}`,'DELETE',undefined,u.token);
 else await api('/rest/v1/content_likes','POST',{content_type:data.type,content_id:data.id,user_id:u.id},u.token);
 return {ok:true};
});
export const addQnAComment=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({type:z.enum(['question','answer']),id:z.string().uuid(),body:z.string().trim().min(1).max(2000)}).parse(v)).handler(async({data})=>{
 const u=await auth();await api('/rest/v1/content_comments','POST',{content_type:data.type,content_id:data.id,user_id:u.id,body:data.body},u.token);return {ok:true};
});
export const deleteQnAComment=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid()}).parse(v)).handler(async({data})=>{
 const u=await auth();await api(`/rest/v1/content_comments?id=eq.${data.id}&user_id=eq.${u.id}`,'DELETE',undefined,u.token);return {ok:true};
});

export type SiteSearchResult = { type: 'post'|'question'|'answer'|'profile'|'gallery'|'page'; title: string; excerpt: string; slug: string; url: string; created_at: string };
export const searchSiteContent=createServerFn({method:'GET'})
 .inputValidator((v:unknown)=>z.object({query:z.string().trim().min(2).max(240)}).parse(v))
 .handler(async({data}):Promise<SiteSearchResult[]>=>{
 const caller=await auth().catch(() => null);

  const read = (path: string) => api(path, 'GET', undefined, caller?.token);
  const original=data.query.replace(/[,*()]/g,' ').trim();
  let terms=[original];
  const lovableKey=process.env["LOVABLE_API_KEY"]?.trim();
  const openRouterKey=process.env["OPENROUTER_API_KEY"]?.trim();
  if(lovableKey||openRouterKey){
   try{
    const useOpenRouter=!lovableKey&&!!openRouterKey;
    const provider=createOpenAI({
     baseURL:useOpenRouter?"https://openrouter.ai/api/v1":"https://ai.gateway.lovable.dev/v1",
     apiKey:useOpenRouter?openRouterKey!:lovableKey!,
     headers:useOpenRouter?{"HTTP-Referer":"https://sheikhsanawar.lovable.app","X-Title":"Ventraze AI Search"}:{"Lovable-API-Key":lovableKey!,"X-Lovable-AIG-SDK":"vercel-ai-sdk"}
    });
    const expanded=await generateText({
     model:provider.chat(useOpenRouter?(process.env["OPENROUTER_MODEL"]?.trim()||"openai/gpt-4o"):"openai/chat-latest"),
     prompt:"You Are Ventraze AI Search. Extract 4 to 7 concise search phrases and related keywords that preserve the user's intent. Return only comma-separated phrases. Do not answer the user. Query: "+original,
     maxOutputTokens:120
    });
    const candidates=expanded.text.split(/[,\\n]/).map(x=>x.trim().replace(/^["'\\s]+|["'\\s]+$/g,"")).filter(x=>x.length>=2&&x.length<=90);
    terms=[...new Set([original,...candidates])].slice(0,7);
   }catch(error){console.warn("Ventraze Search Expansion Unavailable; Using Exact Query",error);}
  }
  const all=await Promise.all(terms.map(async term=>{
   const pattern=encodeURIComponent("%"+term.replace(/[,*()]/g," ")+"%");
   const [posts,questions,answers,profiles,gallery]=await Promise.all([
    read("/rest/v1/blog_posts?status=eq.published&or=(title.ilike."+pattern+",body.ilike."+pattern+",excerpt.ilike."+pattern+",category.ilike."+pattern+")&select=title,excerpt,body,slug,published_at,category,tags&order=published_at.desc&limit=20"),
    read("/rest/v1/questions?or=(title.ilike."+pattern+",body.ilike."+pattern+",category.ilike."+pattern+")&select=title,body,slug,created_at,category,tags&order=created_at.desc&limit=20"),
    read("/rest/v1/question_answers?body=ilike."+pattern+"&select=body,question_id,created_at&order=created_at.desc&limit=20"),
    read("/rest/v1/profiles?or=(name.ilike."+pattern+",username.ilike."+pattern+",bio.ilike."+pattern+")&select=id,name,username,bio&limit=30"),
    read("/rest/v1/gallery_items?or=(title.ilike."+pattern+",caption.ilike."+pattern+",category.ilike."+pattern+")&select=id,title,caption,category,tags&limit=30")
   ]);
   const answerResults=await Promise.all((answers as {body:string;question_id:string;created_at:string}[]).map(async a=>{
    const q=await read("/rest/v1/questions?id=eq."+a.question_id+"&select=title,slug&limit=1");
    return q[0]?{type:"answer" as const,title:q[0].title,excerpt:a.body.slice(0,260),slug:q[0].slug,url:"/questions/"+q[0].slug,created_at:a.created_at}:null;
   }));
   const profileResults=(profiles as {id:string;name:string;username:string;bio:string|null}[]).map(p=>({
    type:"profile" as const,title:p.name||p.username,excerpt:p.bio||"Community Profile",slug:p.username,url:"/profile/"+encodeURIComponent(p.username),created_at:""
   }));
   const galleryResults=(gallery as {id:string;title:string;caption:string|null;category:string;tags:string[]|null}[]).map(g=>({
    type:"gallery" as const,title:g.title,excerpt:[g.category,g.caption,...(g.tags||[])].filter(Boolean).join(" · ").slice(0,260),slug:g.id,url:"/gallery",created_at:""
   }));
   return [
    ...(posts as {title:string;excerpt:string|null;body:string;slug:string;published_at:string;category:string;tags:string[]}[]).map(p=>({type:"post" as const,title:p.title,excerpt:[p.category,...(p.tags||[]),p.excerpt||p.body.slice(0,260)].join(" · ").slice(0,260),slug:p.slug,url:"/blog/"+p.slug,created_at:p.published_at})),
    ...(questions as {title:string;body:string;slug:string;created_at:string;category:string;tags:string[]}[]).map(q=>({type:"question" as const,title:q.title,excerpt:[q.category,...(q.tags||[]),q.body.slice(0,260)].join(" · ").slice(0,260),slug:q.slug,url:"/questions/"+q.slug,created_at:q.created_at})),
    ...answerResults.filter((a):a is NonNullable<typeof a>=>a!==null),
    ...profileResults,
    ...galleryResults
   ];
  }));
  const unique=new Map<string,SiteSearchResult>();
  for(const item of all.flat()) unique.set(item.type+":"+item.slug,item);
  const pages=[
   {type:"page" as const,title:"Sheikh Sanawar — Homepage",excerpt:"Main Portfolio, Creator Identity, Gallery, Blog, Community, Contact, And Legal Documents.",slug:"home",url:"/",created_at:""},
   {type:"page" as const,title:"About Me",excerpt:"Public Biography, GamerOwlen, KREYSET, Interests, And Ambitions.",slug:"about",url:"/about",created_at:""},
   {type:"page" as const,title:"Gallery",excerpt:"Browse Photos In Grid Or Layered Carousel View.",slug:"gallery",url:"/gallery",created_at:""},
   {type:"page" as const,title:"Blog",excerpt:"Published Articles And Written Content.",slug:"blog",url:"/blog",created_at:""},
   {type:"page" as const,title:"Community",excerpt:"Discover Community Profiles And Connect With Members.",slug:"community",url:"/community",created_at:""},
   {type:"page" as const,title:"Questions And Answers",excerpt:"Browse Questions, Discussions, And Answers.",slug:"questions",url:"/questions",created_at:""},
   {type:"page" as const,title:"Hotboard",excerpt:"Discover Trending Community Posts And Questions Called Hotdishes.",slug:"hotboard",url:"/hotboard",created_at:""},
   {type:"page" as const,title:"Help & Support",excerpt:"Frequently Asked Questions And Website Help.",slug:"help",url:"/help",created_at:""},
   {type:"page" as const,title:"Stay Connected",excerpt:"Social Profiles, Email Cards, And Contact Form.",slug:"stay-connected",url:"/stay-connected",created_at:""},
   {type:"page" as const,title:"Terms, Policies And Guidelines",excerpt:"Terms & Conditions, Privacy Policies, And Community Guidelines.",slug:"legal",url:"/legal",created_at:""}
  ];
  for(const page of pages)if((page.title+" "+page.excerpt).toLowerCase().includes(original.toLowerCase()))unique.set(page.type+":"+page.slug,page);
  return [...unique.values()].slice(0,100);
 });
export const clearNotification=createServerFn({method:'POST'})
 .inputValidator((v:unknown)=>z.object({id:z.string().min(1).max(100)}).parse(v))
 .handler(async({data})=>{
  const u=await auth();
  if(data.id.startsWith('site-update-')){
   const updateId=data.id.slice('site-update-'.length);
   const seen=await api('/rest/v1/site_update_reads?user_id=eq.'+u.id+'&update_id=eq.'+updateId+'&select=update_id&limit=1','GET',undefined,u.token);
   if(!seen[0])await api('/rest/v1/site_update_reads','POST',{user_id:u.id,update_id:updateId},u.token);
  } else {
   await api('/rest/v1/notifications?id=eq.'+data.id+'&user_id=eq.'+u.id,'DELETE',undefined,u.token);
  }
  return {ok:true};
 });
export const clearAllNotifications=createServerFn({method:'POST'}).handler(async()=>{
  const u=await auth();
  await api('/rest/v1/notifications?user_id=eq.'+u.id,'DELETE',undefined,u.token);
  const [updates,reads]=await Promise.all([
   api('/rest/v1/site_updates?select=id','GET',undefined,u.token),
   api('/rest/v1/site_update_reads?user_id=eq.'+u.id+'&select=update_id','GET',undefined,u.token)
  ]);
  const seen=new Set((reads as {update_id:string}[]).map(row=>row.update_id));
  const missing=(updates as {id:string}[]).filter(row=>!seen.has(row.id)).map(row=>({user_id:u.id,update_id:row.id}));
  if(missing.length)await api('/rest/v1/site_update_reads','POST',missing,u.token);
  return {ok:true};
});
