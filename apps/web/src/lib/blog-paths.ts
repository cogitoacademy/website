import type { BlogLocale } from './blog-api';

export function blogHomePath(locale: BlogLocale) {
  return `/${locale}/blog`;
}

/**
 * Locale-less href for blog list pagination. next-intl's `Link` adds the
 * current locale prefix, so including it here produces `/id/id/blog?page=2`.
 */
export function blogPageHref(page: number) {
  return page > 1 ? `/blog?page=${page}` : '/blog';
}

export function articlePath(locale: BlogLocale, slug: string) {
  return `${blogHomePath(locale)}/${slug}`;
}

export function categorySegment(locale: BlogLocale) {
  return locale === 'id' ? 'kategori' : 'category';
}

export function categoryPath(locale: BlogLocale, slug: string) {
  return `${blogHomePath(locale)}/${categorySegment(locale)}/${slug}`;
}
