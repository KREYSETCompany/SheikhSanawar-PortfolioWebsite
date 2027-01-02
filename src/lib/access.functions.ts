import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { auth } from './community.server';
export const getAccountAccess = createServerFn({ method: 'GET' }).handler(async () => {
  setResponseHeader('Cache-Control', 'private, no-store');
  const user = await auth().catch(() => null);
  return { allowed: !!user };
});
