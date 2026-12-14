import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { permanentRedirectTarget } from './lib/host-redirect';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const target = permanentRedirectTarget(
    request.headers.get('host'),
    request.nextUrl.pathname,
    request.nextUrl.search,
  );

  if (target) {
    return NextResponse.redirect(new URL(target, request.url), 308);
  }

  // `/` stays with next-intl so the locale comes from NEXT_LOCALE or
  // Accept-Language instead of always landing on the default locale.
  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|trpc|_next|_vercel|.*\\..*).*)'],
};
