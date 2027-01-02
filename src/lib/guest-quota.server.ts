import { getCookie, setCookie } from '@tanstack/react-start/server';
import { config } from './community.server';
import type { Quota } from './guest-quota';
const COOKIE = 'ss-guest-v1';
async function signature(id: string) {
  const secret = process.env['SUPABASE_SERVICE_ROLE_KEY'];
  if (!secret) throw new Error('Guest usage service is not configured.');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`ss-guest-v1:${id}`));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}
export async function guestId() {
  const value = getCookie(COOKIE);
  const [id, sig] = value?.split('.') ?? [];
  if (id && /^[0-9a-f-]{36}$/.test(id) && sig) {
    const expected = await signature(id);
    if (sig.length === expected.length && [...sig].reduce((diff, c, i) => diff | (c.charCodeAt(0) ^ expected.charCodeAt(i)), 0) === 0) return id;
  }
  const fresh = crypto.randomUUID();
  setCookie(COOKIE, `${fresh}.${await signature(fresh)}`, { httpOnly: true, secure: true, sameSite: 'none', partitioned: true, path: '/', maxAge: 365 * 24 * 3600 });
  return fresh;
}
export async function guestQuota(kind: 'message' | 'image', consume = false): Promise<Quota> {
  const id = await guestId();
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data, error } = await supabaseAdmin.rpc('guest_ai_quota', { p_guest: id, p_kind: kind, p_consume: consume });
  if (error) throw new Error('Guest usage could not be checked. Please try again.');
  return data as unknown as Quota;
}
export async function authenticatedRequest(request: Request) {
  const header = request.headers.get('authorization');
  if (!header) return false;
  if (!header.startsWith('Bearer ')) throw new Error('Invalid session. Please sign in again.');
  const { url, key } = config();
  const response = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: header } });
  if (!response.ok) throw new Error('Your session has expired. Please sign in again.');
  const user = await response.json() as { id?: string };
  return !!user.id;
}
