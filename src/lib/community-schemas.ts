import { z } from 'zod';
export const profileSchema = z.object({ name: z.string().trim().min(1).max(100), username: z.string().trim().regex(/^[a-zA-Z0-9_]{3,40}$/), avatar_path: z.string().max(300).nullable(), bio: z.string().trim().max(300).default('') });
export const mediaSchema = z.object({ path: z.string().max(300), type: z.enum(['image','audio','video']), name: z.string().max(100) });
export const hashtagSchema = z.string().trim().regex(/^[A-Za-z0-9_-]{1,40}$/, 'Tags Can Use Letters, Numbers, Underscores, And Hyphens.');
export const postSchema = z.object({ title: z.string().trim().min(1).max(180), body: z.string().trim().max(20000), code: z.string().max(20000), media: z.array(mediaSchema).max(8), category: z.string().trim().min(1).max(80).default("General"), tags: z.array(hashtagSchema).max(10).default([]) }).refine(v => v.body.length > 0 || v.code.length > 0 || v.media.length > 0, 'Add Text, Code, Or Media.');
export function parseHashtags(value: string) { return [...new Set(value.split(/[\s,]+/).map((tag) => tag.replace(/^#/, '').trim()).filter(Boolean))]; }
export const audioNameSchema = z.string().trim().min(1, 'Please Enter An Audio Name.').max(80);
export function ownedPath(path: string, userId: string) { return path.startsWith(`${userId}/`) && !path.includes('..') && /^[a-zA-Z0-9_./-]+$/.test(path); }
export function badgeForRoles(roles: string[]) { return roles.includes('verified') ? 'Verified' : 'User'; }
export function publicProfileName(name: string, username: string) {
  return username.toLowerCase() === 'shaikhsarafat' && name.toLowerCase() === 'shaikhsarafat' ? 'Shaikh Sarafat' : name;
}
