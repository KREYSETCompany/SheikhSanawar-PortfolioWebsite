import { describe, expect, it } from 'vitest';
import { isAccountOnlyPath } from '@/lib/access';
import { quotaAt, GUEST_WINDOW_MS } from '@/lib/guest-quota';
describe('Account-only sections', () => {
  it.each(['/community', '/blog', '/blog/example', '/questions', '/questions/example', '/notifications', '/settings'])('gates %s', path => expect(isAccountOnlyPath(path)).toBe(true));
  it.each(['/', '/about', '/gallery', '/stay-connected', '/legal', '/blogger'])('keeps %s public', path => expect(isAccountOnlyPath(path)).toBe(false));
});
describe('Rolling guest quota boundaries', () => {
  const now = 1700000000000;
  it('allows the eighth message but denies the ninth', () => {
    expect(quotaAt(Array(7).fill(now), 'message', now).allowed).toBe(true);
    expect(quotaAt(Array(8).fill(now), 'message', now)).toMatchObject({ allowed: false, remaining: 0 });
  });
  it('allows two images, never a third', () => {
    expect(quotaAt([now], 'image', now).allowed).toBe(true);
    expect(quotaAt([now, now], 'image', now).allowed).toBe(false);
  });
  it('expires only uses at or before the rolling boundary', () => {
    expect(quotaAt(Array(8).fill(now - GUEST_WINDOW_MS + 1), 'message', now).allowed).toBe(false);
    expect(quotaAt(Array(8).fill(now - GUEST_WINDOW_MS), 'message', now).remaining).toBe(8);
  });
  it('bypasses guest limits for authenticated accounts', () => expect(quotaAt(Array(20).fill(now), 'message', now, true).allowed).toBe(true));
});
