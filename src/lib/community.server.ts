import { getRequest } from '@tanstack/react-start/server';
import { publicProfileName } from './community-schemas';

export type Profile = { id: string; name: string; username: string; avatar_path: string | null; bio: string; avatar_url?: string; badge?: string };

export function config() {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'] || process.env['SUPABASE_ANON_KEY'] || process.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('Account Service Is Not Configured.');
  return { url: url.replace(/\/$/, ''), key };
}

export async function api(path: string, method = 'GET', body?: unknown, token?: string) {
  const { url, key } = config();
  const response = await fetch(`${url}${path}`, {
    method,
    headers: { apikey: key, ...(token ? { Authorization: `Bearer ${token}` } : {}), 'Content-Type': 'application/json', Prefer: 'return=representation' },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) {
    let detail = '';
    try {
      const payload = await response.clone().json() as { message?: string; msg?: string; error_description?: string; code?: string };
      detail = payload.message || payload.msg || payload.error_description || '';
    } catch { /* Keep A Safe Fallback When The API Does Not Return JSON. */ }
    if (response.status === 401 || response.status === 403) throw new Error(detail || 'Sign In To Continue Or Check Your Permissions.');
    if (response.status === 409) throw new Error(detail || 'This Information Is Already In Use. Check For A Duplicate Username Or Record.');
    if (response.status === 400 || response.status === 422) throw new Error(detail || 'Some Information Was Rejected. Check The Details And Try Again.');
    throw new Error(detail || `The Account Service Returned Error ${response.status}. Please Try Again.`);
  }
  return response.status === 204 ? null : response.json();
}

export async function auth(): Promise<{ id: string; token: string; user: { email?: string; user_metadata?: Record<string, unknown> } }> {
  const header = getRequest().headers.get('authorization');
  if (!header?.startsWith('Bearer ')) throw new Error('Please Sign In To Continue.');
  const token = header.slice(7);
  const user = await api('/auth/v1/user', 'GET', undefined, token);
  if (!user.id) throw new Error('Please Sign In To Continue.');
  return { id: user.id as string, token, user };
}

export async function signed(path: string, bucket = 'blog-media', token?: string) {
  const result = await api(`/storage/v1/object/sign/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`, 'POST', { expiresIn: 3600 }, token);
  const publicUrl = (process.env['VITE_SUPABASE_URL'] || config().url).replace(/\\/$/, '');
  const signedPath = String(result.signedURL || '');
  if (!signedPath) throw new Error('Media URL Could Not Be Created.');
  return /^https?:\\/\\//i.test(signedPath) ? signedPath : `${publicUrl}/storage/v1/${signedPath.replace(/^\\/+/, '')}`;
}

export async function publicProfile(id: string): Promise<Profile | null> {
  const rows = await api(`/rest/v1/profiles?id=eq.${encodeURIComponent(id)}&select=id,name,username,avatar_path,bio`);
  const profile = rows[0];
  if (!profile) return null;
  const roles = await api(`/rest/v1/user_roles?user_id=eq.${encodeURIComponent(id)}&role=eq.verified&select=role`);
  return {
    ...profile,
    name: publicProfileName(profile.name, profile.username),
    badge: roles.length ? 'Verified' : 'User',
    avatar_url: profile.avatar_path ? await signed(profile.avatar_path).catch(() => undefined) : undefined,
  };
}
