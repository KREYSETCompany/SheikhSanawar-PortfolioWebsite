export const ACCOUNT_ONLY_PATHS = ['/community', '/blog', '/questions', '/notifications', '/settings'];
export function isAccountOnlyPath(path: string) {
  return ACCOUNT_ONLY_PATHS.some(base => path === base || path.startsWith(`${base}/`));
}
