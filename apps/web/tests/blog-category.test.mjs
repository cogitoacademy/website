import { afterEach, describe, expect, mock, test } from 'bun:test';
import { loadCategoryPage } from '../src/lib/blog-category.ts';

process.env.COGITO_APP_API_URL = 'http://localhost:3001';

const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

function card(id, categorySlug) {
  return {
    id: `article-${id}`,
    slug: `article-${id}`,
    title: `Article ${id}`,
    excerpt: 'Ringkasan',
    hero: null,
    category: { slug: categorySlug, title: categorySlug },
    subcategory: null,
    tutorName: null,
    publishedAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-02T00:00:00.000Z',
    readingMinutes: 4,
  };
}

function category(locale, id, slug, articleCount) {
  return {
    id,
    parentId: null,
    slug,
    title: `${locale} ${slug}`,
    intro: null,
    articleCount,
  };
}

function mockBlogApi(totalArticles) {
  globalThis.fetch = mock(async (url, init) => {
    const body = JSON.parse(init.body).json;
    if (String(url).endsWith('/categories')) {
      return Response.json({
        json: [
          category(
            body.locale,
            'cat-debate',
            body.locale === 'id' ? 'debat' : 'debate',
            totalArticles,
          ),
          category(body.locale, 'cat-essay', 'essay', 1),
        ],
      });
    }
    if (String(url).endsWith('/list')) {
      const limit = body.limit;
      const page = body.page ?? 1;
      const start = (page - 1) * limit;
      // The last two articles belong to the debate category on the second page.
      const all = Array.from({ length: totalArticles }, (_, index) =>
        card(index + 1, index < 2 ? (body.locale === 'id' ? 'debat' : 'debate') : 'essay'),
      );
      const rows = all.slice(start, start + limit);
      const hasMore = start + limit < totalArticles;
      return Response.json({ json: { rows, nextCursor: hasMore ? `cursor-${page}` : null } });
    }
    return new Response(null, { status: 404 });
  });
}

describe('loadCategoryPage', () => {
  test('reads every page before filtering a category', async () => {
    mockBlogApi(26);

    const result = await loadCategoryPage('id', 'debat');

    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;
    expect(result.articles).toHaveLength(2);
    expect(result.articles.every((article) => article.category.slug === 'debat')).toBe(true);
    expect(result.sibling).toEqual({ locale: 'en', slug: 'debate' });
  });

  test('returns missing when the category does not exist', async () => {
    mockBlogApi(26);

    const result = await loadCategoryPage('id', 'unknown');

    expect(result.status).toBe('missing');
  });
});
