import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { z } from 'zod';
import { audioNameSchema, ownedPath, postSchema, profileSchema, publicProfileName } from './community-schemas';
export type Profile = { id: string; name: string; username: string; avatar_path: string | null; avatar_url?: string; badge?: string };
export type Media = { path: string; type: 'image'|'audio'|'video'; name: string; url?: string };
function config() {
 const url = process.env['SUPABASE_URL']; const key = process.env['SUPABASE_PUBLISHABLE_KEY'] || process.env['SUPABASE_ANON_KEY'] || process.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
 if (!url || !key) throw new Error('Account Service Is Not Configured.'); return {url: url.replace(/\/$/,''), key};
}
async function api(path: string, method = 'GET', body?: unknown, token?: string) {
 const {url,key} = config(); const r = await fetch(`${url}${path}`, {method,headers:{apikey:key, ...(token ? {Authorization:`Bearer ${token}`} : {}), 'Content-Type':'application/json',Prefer:'return=representation'}, ...(body !== undefined ? {body:JSON.stringify(body)} : {})});
 if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Sign In To Continue Or Check Your Permissions.' : 'This Action Could Not Be Saved. Please Try Again.');
 return r.status === 204 ? null : r.json();
}
async function auth(): Promise<{ id: string; token: string; user: { user_metadata?: Record<string, unknown> } }> {
 const h=getRequest().headers.get('authorization'); if (!h?.startsWith('Bearer ')) throw new Error('Please Sign In To Continue.');
 const token=h.slice(7); const user=await api('/auth/v1/user','GET',undefined,token); if(!user.id) throw new Error('Please Sign In To Continue.'); return {id:user.id as string,token,user};
}
async function signed(path: string, bucket = 'blog-media', token?: string) {
 const result=await api(`/storage/v1/object/sign/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`,'POST',{expiresIn:3600},token);
 const publicUrl=process.env['VITE_SUPABASE_URL'] || config().url;
 return `${publicUrl}/storage/v1${result.signedURL}`;
}
export async function publicProfile(id: string): Promise<Profile | null> {
 const rows=await api(`/rest/v1/profiles?id=eq.${encodeURIComponent(id)}&select=id,name,username,avatar_path`); const p=rows[0]; if(!p) return null;
 const roles=await api(`/rest/v1/user_roles?user_id=eq.${encodeURIComponent(id)}&role=eq.verified&select=role`);
 return {...p,name:publicProfileName(p.name,p.username),badge:roles.length ? 'Verified':'User',avatar_url:p.avatar_path ? await signed(p.avatar_path).catch(()=>undefined) : undefined};
}
export const getProfile = createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid()}).parse(v)).handler(({data})=>publicProfile(data.id));
export const getPinnedProfiles = createServerFn({method:'GET'}).handler(async()=>{
 const rows: {id:string;username:string}[]=await api('/rest/v1/profiles?username=in.(SheikhSanawar,GamerOwlen,KREYSETCompany)&select=id,username');
 const order=['SheikhSanawar','GamerOwlen','KREYSETCompany'];
 const profiles=await Promise.all(rows.map(async row=>{
  const profile=await publicProfile(row.id);
  if(!profile || profile.badge!=='Verified') return null;
  const followers: {follower_id:string}[]=await api(`/rest/v1/profile_follows?following_id=eq.${row.id}&select=follower_id`);
  return {...profile,followers:followers.map(f=>f.follower_id)};
 }));
 return profiles.filter(p=>p!==null).sort((a,b)=>order.indexOf(a.username)-order.indexOf(b.username));
});
export const saveProfile = createServerFn({method:'POST'}).inputValidator((v:unknown)=>profileSchema.parse(v)).handler(async({data})=>{
 const u=await auth(); if(data.avatar_path && !ownedPath(data.avatar_path,u.id)) throw new Error('Invalid Profile Photo.');
 await api(`/rest/v1/profiles?id=eq.${u.id}`,'PATCH',data,u.token); return {ok:true};
});
export const publishPost = createServerFn({method:'POST'}).inputValidator((v:unknown)=>postSchema.parse(v)).handler(async({data})=>{
 const u=await auth(); if(data.media.some(m=>!ownedPath(m.path,u.id))) throw new Error('Invalid Media File.');
 const slug=`post-${crypto.randomUUID()}`;
 await api('/rest/v1/blog_posts','POST',{...data,slug,author_id:u.id,excerpt:data.body.slice(0,240),status:'published',published_at:new Date().toISOString()},u.token); return {slug};
});
export const getInteractions = createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({postId:z.string().uuid(),authorId:z.string().uuid().nullable()}).parse(v)).handler(async({data})=>{
 const likes=await api(`/rest/v1/post_likes?post_id=eq.${data.postId}&select=user_id`);
 const comments=await api(`/rest/v1/post_comments?post_id=eq.${data.postId}&select=*&order=created_at`);
 const follows=data.authorId ? await api(`/rest/v1/profile_follows?following_id=eq.${data.authorId}&select=follower_id`) : [];
 return {likes:likes.map((v:{user_id:string})=>v.user_id) as string[],follows:follows.map((v:{follower_id:string})=>v.follower_id) as string[],comments:await Promise.all(comments.map(async(c:{id:string;user_id:string;body:string;created_at:string})=>({...c,profile:await publicProfile(c.user_id)})))};
});
export const interact = createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({kind:z.enum(['like','follow']),id:z.string().uuid(),remove:z.boolean()}).parse(v)).handler(async({data})=>{
 const u=await auth(); const table=data.kind==='like'?'post_likes':'profile_follows'; const target=data.kind==='like'?'post_id':'following_id'; const owner=data.kind==='like'?'user_id':'follower_id';
 if(data.kind==='follow' && data.id===u.id) throw new Error('You Cannot Follow Yourself.');
 await api(`/rest/v1/${table}${data.remove?`?${target}=eq.${data.id}&${owner}=eq.${u.id}`:''}`,data.remove?'DELETE':'POST',data.remove?undefined:{[target]:data.id,[owner]:u.id},u.token);return {ok:true};
});
export const addComment = createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({postId:z.string().uuid(),body:z.string().trim().min(1).max(2000)}).parse(v)).handler(async({data})=>{
 const u=await auth();await api('/rest/v1/post_comments','POST',{post_id:data.postId,user_id:u.id,body:data.body},u.token);return {ok:true};
});
export const deleteComment = createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid()}).parse(v)).handler(async({data})=>{const u=await auth(); await api(`/rest/v1/post_comments?id=eq.${data.id}&user_id=eq.${u.id}`,'DELETE',undefined,u.token);return {ok:true};});
export const getAccountAudios=createServerFn({method:'GET'}).handler(async()=>{const u=await auth();const rows=await api('/rest/v1/account_audios?select=*&order=created_at', 'GET',undefined,u.token);const raw=u.user.user_metadata?.['audio_cover_paths'];const covers=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw as Record<string,unknown>:{};return Promise.all(rows.map(async(r:{id:string;name:string;path:string})=>{const coverPath=covers[r.id];const cover_url=typeof coverPath==='string'&&ownedPath(coverPath,u.id)?await signed(coverPath,'blog-media',u.token).catch(()=>undefined):undefined;return {...r,url:await signed(r.path,'account-audio',u.token),cover_url};}));});
export const saveAccountAudio=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({name:audioNameSchema,path:z.string().max(300)}).parse(v)).handler(async({data})=>{const u=await auth();if(!ownedPath(data.path,u.id))throw new Error('Invalid Audio File.');await api('/rest/v1/account_audios','POST',{...data,user_id:u.id},u.token);return {ok:true};});
export const renameAccountAudio=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),name:audioNameSchema}).parse(v)).handler(async({data})=>{const u=await auth();await api(`/rest/v1/account_audios?id=eq.${data.id}&user_id=eq.${u.id}`,'PATCH',{name:data.name},u.token);return {ok:true};});
export const removeAccountAudio=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid()}).parse(v)).handler(async({data})=>{const u=await auth();const rows=await api(`/rest/v1/account_audios?id=eq.${data.id}&user_id=eq.${u.id}`,'GET',undefined,u.token);if(rows[0]){await api('/storage/v1/object/account-audio','DELETE',{prefixes:[rows[0].path]},u.token);await api(`/rest/v1/account_audios?id=eq.${data.id}&user_id=eq.${u.id}`,'DELETE',undefined,u.token);}return {ok:true};});
export const resolveMedia=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({postId:z.string().uuid()}).parse(v)).handler(async({data}):Promise<Media[]>=>{const rows=await api(`/rest/v1/blog_posts?id=eq.${data.postId}&select=media`);if(!rows[0])return [];return Promise.all((rows[0].media as Media[]).map(async m=>({...m,url:await signed(m.path)})));});
export type Notice = { id: string; kind: 'like'|'comment'|'follow'; read: boolean; created_at: string; post_slug: string|null; post_title: string|null; actor: Profile|null };
export const getNotifications=createServerFn({method:'GET'}).handler(async():Promise<Notice[]>=>{const u=await auth();const rows=await api('/rest/v1/notifications?select=*&order=created_at.desc&limit=50','GET',undefined,u.token);
 return Promise.all(rows.map(async(n:{id:string;kind:Notice['kind'];read:boolean;created_at:string;post_id:string|null;actor_id:string})=>{const post=n.post_id?(await api(`/rest/v1/blog_posts?id=eq.${n.post_id}&select=slug,title`,'GET',undefined,u.token))[0]:null;return {id:n.id,kind:n.kind,read:n.read,created_at:n.created_at,post_slug:post?.slug??null,post_title:post?.title??null,actor:await publicProfile(n.actor_id)};}));});
export const markNotificationsRead=createServerFn({method:'POST'}).handler(async()=>{const u=await auth();await api(`/rest/v1/notifications?user_id=eq.${u.id}&read=eq.false`,'PATCH',{read:true},u.token);return {ok:true};});
export type FullProfile = Profile & { followers: string[]; following: number; posts: { id: string; slug: string; title: string; published_at: string }[] };
export const getFullProfile=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({username:z.string().min(1).max(40).regex(/^[A-Za-z0-9_]+$/)}).parse(v)).handler(async({data}):Promise<FullProfile|null>=>{
 const rows: {id:string}[]=await api(`/rest/v1/profiles?username=ilike.${encodeURIComponent(data.username)}&select=id&limit=1`);const row=rows[0];if(!row)return null;
 const profile=await publicProfile(row.id);if(!profile)return null;
 const [followers,following,posts]=await Promise.all([
  api(`/rest/v1/profile_follows?following_id=eq.${row.id}&select=follower_id`) as Promise<{follower_id:string}[]>,
  api(`/rest/v1/profile_follows?follower_id=eq.${row.id}&select=following_id`) as Promise<{following_id:string}[]>,
  api(`/rest/v1/blog_posts?author_id=eq.${row.id}&status=eq.published&select=id,slug,title,published_at&order=published_at.desc`) as Promise<FullProfile['posts']>,
 ]);
 return {...profile,followers:followers.map(f=>f.follower_id),following:following.length,posts};
});
export const getMembers=createServerFn({method:'GET'}).handler(async()=>{const rows: {id:string}[]=await api('/rest/v1/profiles?select=id&order=created_at.desc&limit=60');const all=await Promise.all(rows.map(r=>publicProfile(r.id)));return all.filter((p):p is Profile=>p!==null);});
