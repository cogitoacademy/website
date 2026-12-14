import { APEX_HOST, CANONICAL_HOST } from './constants';

/**
 * The old Vercel production host duplicate; kept as a constant so the redirect
 * can be removed in one place once the Vercel domain is retired.
 */
export const LEGACY_VERCEL_HOST = 'cogitoacademy.vercel.app';

/**
 * Returns the permanent (308) redirect target for requests that should not keep
 * their current host, or null when the request can be handled in place.
 *
 * The locale-prefixed root (`/` to `/id` or `/en`) is intentionally not handled
 * here: next-intl resolves it from the `NEXT_LOCALE` cookie or the
 * `Accept-Language` header. Forcing the default locale with a 308 pinned
 * English visitors to `/id` and cached the redirect in their browser.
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

  return null;
}
