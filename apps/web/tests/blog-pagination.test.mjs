import { describe, expect, test } from 'bun:test';
import { blogHomePath, blogPageHref, isOutOfRangeBlogPage } from '../src/lib/blog-paths.ts';

describe('blog pagination hrefs', () => {
  test('keeps list pagination locale-less for next-intl Link', () => {
    expect(blogPageHref(1)).toBe('/blog');
    expect(blogPageHref(2)).toBe('/blog?page=2');
    expect(blogPageHref(2)).not.toContain('/id/');
    expect(blogPageHref(2)).not.toContain('/en/');
  });

  test('keeps plain error-retry anchors on the locale-prefixed path', () => {
    expect(blogHomePath('id')).toBe('/id/blog');
    expect(blogHomePath('en')).toBe('/en/blog');
  });

  test('flags pages beyond the last one as out of range', () => {
    expect(isOutOfRangeBlogPage(1, 0)).toBe(false);
    expect(isOutOfRangeBlogPage(2, 12)).toBe(false);
    expect(isOutOfRangeBlogPage(2, 0)).toBe(true);
  });
});
