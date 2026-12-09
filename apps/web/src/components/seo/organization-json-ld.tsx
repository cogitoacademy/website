import { organizationJsonLd } from '@/lib/seo';

export function OrganizationJsonLd() {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify escapes quotes; `<` is escaped so the payload cannot close the tag.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(organizationJsonLd()).replace(/</g, '\\u003c'),
      }}
    />
  );
}
