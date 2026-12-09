import { APEX_HOST, CANONICAL_HOST, DEFAULT_LOCALE } from './constants';

/**
 * The old Vercel production host duplicate; kept as a constant so the redirect
 * can be removed in one place once the Vercel domain is retired.
 */
export const LEGACY_VERCEL_HOST = 'cogitoacademy.vercel.app';

/**
 * Returns the permanent (308) redirect target for requests that should not keep
 * their current host or path, or null when the request can be handled in place.
 */
export function permanentRedirectTarget(
  hostHeader: string | null | undefined,
  pathname: string,
  search = '',
): string | null {
  const host = hostHeader?.split(':')[0]?.toLowerCase();
  if (!host) return null;

  if (host === APEX_HOST || host === LEGACY_VERCEL_HOST) {
    return `https://${CANONICAL_HOST}${pathname}${search}`;
  }

  if (host === CANONICAL_HOST && pathname === '/') {
    return `/${DEFAULT_LOCALE}${search}`;
  }

  return null;
}
