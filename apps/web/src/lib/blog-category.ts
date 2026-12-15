import type { BlogCard, BlogLocale } from './blog-api';
import { getBlogArticles, getBlogCategories } from './blog-api';

// The public blog API caps page size at 24, while categories are filtered here
// from the full list, so every page has to be read before a category is judged.
const BLOG_PAGE_LIMIT = 24;
const MAX_BLOG_PAGES = 100;

async function getAllArticles(locale: BlogLocale): Promise<BlogCard[]> {
  const rows: BlogCard[] = [];
  for (let page = 1; page <= MAX_BLOG_PAGES; page += 1) {
    const result = await getBlogArticles(locale, BLOG_PAGE_LIMIT, page);
    rows.push(...result.rows);
    if (result.nextCursor === null || result.rows.length === 0) break;
  }
  return rows;
}

export async function loadCategoryPage(locale: BlogLocale, slug: string) {
  const siblingLocale: BlogLocale = locale === 'id' ? 'en' : 'id';
  const [categories, siblingCategories, rows] = await Promise.all([
    getBlogCategories(locale),
    getBlogCategories(siblingLocale).catch(() => []),
    getAllArticles(locale),
  ]);

  const category = categories.find((item) => item.slug === slug);
  if (!category) return { status: 'missing' as const };

  const articles = rows.filter(
    (article) => article.category.slug === slug || article.subcategory?.slug === slug,
  );
  if (articles.length < 2) return { status: 'missing' as const };

  const sibling = siblingCategories.find((item) => item.id === category.id);
  return {
    status: 'ok' as const,
    category,
    articles,
    sibling:
      sibling && sibling.articleCount >= 2 ? { locale: siblingLocale, slug: sibling.slug } : null,
  };
}
