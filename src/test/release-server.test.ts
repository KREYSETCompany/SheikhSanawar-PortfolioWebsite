import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ auth: vi.fn(), rpc: vi.fn(), quota: vi.fn(), authenticated: vi.fn(), header: vi.fn() }));
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => {
  let validate = (v: unknown) => v;
  const chain = { inputValidator: (v: typeof validate) => { validate = v; return chain; }, handler: (h: (v: { data: unknown }) => unknown) => (input: { data?: unknown } = {}) => h({ data: validate(input.data) }) };
  return chain;
} }));
vi.mock('@tanstack/react-start/server', () => ({ setResponseHeader: mocks.header }));
vi.mock('@/lib/community.server', () => ({ auth: mocks.auth }));
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { rpc: mocks.rpc } }));
vi.mock('@/lib/guest-quota.server', () => ({ guestQuota: mocks.quota, authenticatedRequest: mocks.authenticated }));
import { getCreatorAnalytics } from '@/lib/analytics.functions';
import { getAccountAccess } from '@/lib/access.functions';
import { handleVentrazeChat } from '@/lib/ventraze.server';
const range = { from: '2027-01-01T00:00:00.000Z', to: '2027-01-03T00:00:00.000Z', offset: 0 };
const request = () => new Request('https://example.com/api/ventraze', { method: 'POST', body: JSON.stringify({ messages: [{ id: '1', role: 'user', parts: [{ type: 'text', text: 'hello' }] }] }) });
beforeEach(() => { vi.resetAllMocks(); vi.stubEnv('LOVABLE_API_KEY', ''); vi.stubEnv('OPENROUTER_API_KEY', ''); });
describe('Server account authorization', () => {
  it('denies guest analytics before any query', async () => {
    mocks.auth.mockRejectedValue(new Error('Sign in required'));
    await expect(getCreatorAnalytics({ data: range })).rejects.toThrow('Sign in');
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(await getAccountAccess()).toEqual({ allowed: false });
  });
  it('uses only the verified owner ID and returns aggregates', async () => {
    mocks.auth.mockResolvedValue({ id: 'verified-owner' });
    mocks.rpc.mockResolvedValue({ data: { items: [], totals: [{ type: 'post', views: 2, seconds: 17, likes: 1, comments: 3, items: 1 }], totalItems: 1 }, error: null });
    const result = await getCreatorAnalytics({ data: range });
    expect(mocks.rpc).toHaveBeenCalledWith('creator_analytics', { p_owner: 'verified-owner', p_from: range.from, p_to: range.to, p_offset: 0 });
    expect(result.totals[0]).toMatchObject({ views: 2, seconds: 17 });
    expect(JSON.stringify(result)).not.toContain('visitor_id');
  });
  it('rejects caller-supplied ownership and invalid date ranges', async () => {
    expect(() => getCreatorAnalytics({ data: { ...range, owner: 'someone-else' } } as never)).toThrow();
    expect(() => getCreatorAnalytics({ data: { ...range, to: range.from } })).toThrow();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});
describe('Ventraze server quota enforcement', () => {
  it('rejects an exhausted guest before contacting the provider', async () => {
    mocks.authenticated.mockResolvedValue(false);
    mocks.quota.mockResolvedValue({ allowed: false, remaining: 0, resetAt: null });
    const response = await handleVentrazeChat(request());
    expect(response.status).toBe(429);
    expect(mocks.quota).toHaveBeenCalledWith('message', true);
    expect(await response.json()).toMatchObject({ remaining: 0 });
  });
  it('does not apply guest quotas to a verified account', async () => {
    mocks.authenticated.mockResolvedValue(true);
    expect((await handleVentrazeChat(request())).status).toBe(200);
    expect(mocks.quota).not.toHaveBeenCalled();
  });
  it('fails closed when quota storage is unavailable', async () => {
    mocks.authenticated.mockResolvedValue(false);
    mocks.quota.mockRejectedValue(new Error('Usage unavailable'));
    expect((await handleVentrazeChat(request())).status).toBe(503);
  });
});
