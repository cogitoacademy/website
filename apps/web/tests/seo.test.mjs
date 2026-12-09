import { describe, expect, test } from 'bun:test';
import { BASE_URL } from '../src/lib/constants.ts';
import { permanentRedirectTarget } from '../src/lib/host-redirect.ts';
import { llmsTxt, organizationJsonLd } from '../src/lib/seo.ts';

describe('organizationJsonLd', () => {
  test('describes Cogito Academy with the canonical host and location', () => {
    const organization = organizationJsonLd();

    expect(organization['@type']).toBe('EducationalOrganization');
    expect(organization.name).toBe('Cogito Academy');
    expect(organization.url).toBe(`${BASE_URL}/`);
    expect(organization.logo).toBe(`${BASE_URL}/cogito-academy-logo.png`);
    expect(organization.slogan).toBe('shaping world-class scholar-champions');
    expect(organization.description).toContain('Surabaya');
    expect(organization.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Surabaya',
      addressRegion: 'Jawa Timur',
      addressCountry: 'ID',
    });
    expect(organization.areaServed).toBe('ID');
    expect(organization.sameAs).toEqual(['https://www.instagram.com/cogitoacademy.id/']);
  });
});

describe('llmsTxt', () => {
  test('follows the llms.txt shape with canonical resource links', () => {
    const text = llmsTxt();

    expect(text.startsWith('# Cogito Academy\n> Competition coaching academy in Surabaya')).toBe(
      true,
    );
    expect(text).toContain('## Resources');
    expect(text).toContain(`- [Competition calendar](${BASE_URL}/en/calendar)`);
    expect(text).toContain(`- [Blog](${BASE_URL}/en/blog)`);
    expect(text).toContain(`- [Tutors](${BASE_URL}/en/tutors)`);
    expect(text).toContain(`- [FAQ](${BASE_URL}/en/faq)`);
  });
});

describe('permanentRedirectTarget', () => {
  test('sends the legacy Vercel host to the same path on www', () => {
    expect(permanentRedirectTarget('cogitoacademy.vercel.app', '/en')).toBe(
      'https://www.cogitoacademy.id/en',
    );
    expect(permanentRedirectTarget('CogitoAcademy.Vercel.App:443', '/id/blog', '?page=2')).toBe(
      'https://www.cogitoacademy.id/id/blog?page=2',
    );
  });

  test('sends the apex host to www', () => {
    expect(permanentRedirectTarget('cogitoacademy.id', '/id/tutors')).toBe(
      'https://www.cogitoacademy.id/id/tutors',
    );
  });

  test('makes the www root a permanent redirect to the default locale', () => {
    expect(permanentRedirectTarget('www.cogitoacademy.id', '/')).toBe('/id');
    expect(permanentRedirectTarget('www.cogitoacademy.id', '/', '?utm_source=newsletter')).toBe(
      '/id?utm_source=newsletter',
    );
  });

  test('leaves other hosts and paths alone', () => {
    expect(permanentRedirectTarget('www.cogitoacademy.id', '/en')).toBeNull();
    expect(permanentRedirectTarget('localhost:2001', '/')).toBeNull();
    expect(permanentRedirectTarget('cogito-website-git-feat.vercel.app', '/')).toBeNull();
    expect(permanentRedirectTarget(undefined, '/')).toBeNull();
  });
});
