import { BASE_URL } from './constants';

export const BRAND_NAME = 'Cogito Academy';
export const BRAND_MOTTO = 'shaping world-class scholar-champions';

/**
 * Social profiles are listed in one place so TikTok, YouTube and LinkedIn can
 * be added later without touching the structured data.
 */
export const SOCIAL_PROFILES = ['https://www.instagram.com/cogitoacademy.id/'];

export const ORGANIZATION_DESCRIPTION =
  'Competition coaching academy in Surabaya, Indonesia. Champion tutors coach students aged 12-18, online and offline, for academic and non-academic competitions such as Model UN, World Scholar\u2019s Cup, debate, public speaking, essay, business and olympiads, and more.';

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: BRAND_NAME,
    url: `${BASE_URL}/`,
    logo: `${BASE_URL}/cogito-academy-logo.png`,
    description: ORGANIZATION_DESCRIPTION,
    slogan: BRAND_MOTTO,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Surabaya',
      addressRegion: 'Jawa Timur',
      addressCountry: 'ID',
    },
    areaServed: 'ID',
    sameAs: SOCIAL_PROFILES,
  };
}

const LLMS_RESOURCES = [
  ['Competition calendar', '/en/calendar'],
  ['Blog', '/en/blog'],
  ['Tutors', '/en/tutors'],
  ['FAQ', '/en/faq'],
] as const;

export function llmsTxt() {
  const resources = LLMS_RESOURCES.map(([label, path]) => `- [${label}](${BASE_URL}${path})`);

  return [
    `# ${BRAND_NAME}`,
    '> Competition coaching academy in Surabaya, Indonesia. Champion tutors (#TutorJuara) coach students aged 12-18, online across Indonesia and offline in Surabaya, for competitions such as Model UN, World Scholar\u2019s Cup, debate, public speaking, essay, business and olympiads. The list of competitions keeps growing.',
    '',
    '## Resources',
    ...resources,
    '',
  ].join('\n');
}
