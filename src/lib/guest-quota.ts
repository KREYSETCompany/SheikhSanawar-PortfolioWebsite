export const GUEST_LIMITS = { message: 8, image: 2 } as const;
export const GUEST_WINDOW_MS = 24 * 60 * 60 * 1000;
export type Quota = { allowed: boolean; remaining: number; limit: number; resetAt: string | null };
// Pure boundary model, mirrored by the atomic database function.
export function quotaAt(timestamps: number[], kind: keyof typeof GUEST_LIMITS, now: number, authenticated = false): Quota {
  const active = timestamps.filter(t => t > now - GUEST_WINDOW_MS && t <= now);
  return { allowed: authenticated || active.length < GUEST_LIMITS[kind], remaining: Math.max(0, GUEST_LIMITS[kind] - active.length), limit: GUEST_LIMITS[kind], resetAt: active.length ? new Date(Math.min(...active) + GUEST_WINDOW_MS).toISOString() : null };
}
