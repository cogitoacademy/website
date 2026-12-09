import type { Metadata } from 'next';

import type { BlogArticle, BlogLocale } from './blog-api';
import { articlePath, blogHomePath, categoryPath } from './blog-paths';
import { BASE_URL } from './constants';

const OG_IMAGE = `${BASE_URL}/og-image-cogito.jpg`;
const SHORT_TITLE_SUFFIX = 'Cogito Academy';

/**
 * Blog pages bypass the root title template so the tab reads
 * "Judul | Cogito Academy" instead of the longer site default.
 */
function blogTitle(title: string): Metadata['title'] {
  return { absolute: `${title} | ${SHORT_TITLE_SUFFIX}` };
}

function openGraphLocale(locale: BlogLocale) {
  return locale === 'id' ? 'id_ID' : 'en_US';
}

export function buildBlogHomeMetadata({
  locale,
  title,
  description,
  page = 1,
}: {
  locale: BlogLocale;
  title: string;
  description: string;
  page?: number;
}): Metadata {
  const path = blogHomePath(locale);
  const pageQuery = page > 1 ? `?page=${page}` : '';
  const pageSuffix = page > 1 ? ` — Page ${page}` : '';

  return {
    title: { absolute: `${title}${pageSuffix}` },
    description,
    alternates: {
      canonical: `${BASE_URL}${path}${pageQuery}`,
      languages: {
        id: `${BASE_URL}${blogHomePath('id')}${pageQuery}`,
        en: `${BASE_URL}${blogHomePath('en')}${pageQuery}`,
        'x-default': `${BASE_URL}${blogHomePath('en')}${pageQuery}`,
      },
      types: {
        'application/rss+xml': `${BASE_URL}${path}/rss.xml`,
      },
    },
    openGraph: {
      type: 'website',
      locale: openGraphLocale(locale),
      url: `${BASE_URL}${path}${pageQuery}`,
      siteName: 'Cogito Academy',
      title: `${title}${pageSuffix}`,
      description,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title}${pageSuffix}`,
      description,
      images: [OG_IMAGE],
    },
  };
}

export function buildArticleMetadata(article: BlogArticle, locale: BlogLocale): Metadata {
  const path = articlePath(locale, article.slug);
  const canonical = `${BASE_URL}${path}`;
  const languages: Record<string, string> = { [locale]: canonical };

  if (article.alternate) {
    const alternateUrl = `${BASE_URL}${articlePath(article.alternate.locale, article.alternate.slug)}`;
    languages[article.alternate.locale] = alternateUrl;

    const englishSlug = locale === 'en' ? article.slug : article.alternate.slug;
    languages['x-default'] = `${BASE_URL}${articlePath('en', englishSlug)}`;
  }

  return {
    title: blogTitle(article.seoTitle),
    description: article.metaDescription,
    alternates: { canonical, languages },
    openGraph: {
      type: 'article',
      locale: openGraphLocale(locale),
      url: canonical,
      siteName: 'Cogito Academy',
      title: article.seoTitle,
      description: article.metaDescription,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.seoTitle,
      description: article.metaDescription,
    },
  };
}

export function buildCategoryMetadata({
  locale,
  slug,
  title,
  description,
  siblingSlug,
}: {
  locale: BlogLocale;
  slug: string;
  title: string;
  description: string;
  siblingSlug?: string | null;
}): Metadata {
  const path = categoryPath(locale, slug);
  const canonical = `${BASE_URL}${path}`;
  const languages: Record<string, string> = { [locale]: canonical };

  if (siblingSlug) {
    const siblingLocale: BlogLocale = locale === 'id' ? 'en' : 'id';
    const siblingUrl = `${BASE_URL}${categoryPath(siblingLocale, siblingSlug)}`;
    languages[siblingLocale] = siblingUrl;

    const englishSlug = locale === 'en' ? slug : siblingSlug;
    languages['x-default'] = `${BASE_URL}${categoryPath('en', englishSlug)}`;
  }

  return {
    title: blogTitle(title),
    description,
    alternates: { canonical, languages },
    openGraph: {
      type: 'website',
      locale: openGraphLocale(locale),
      url: canonical,
      siteName: 'Cogito Academy',
      title,
      description,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}
