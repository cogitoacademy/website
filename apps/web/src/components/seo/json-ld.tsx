import type { PublicFaq } from '@/types/faq';

export function FAQJsonLd({ items }: { items: PublicFaq[] }) {
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer
          .map((block) => (block.type === 'paragraph' ? block.text : block.items.join(' ')))
          .join('\n\n'),
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, '\\u003c') }}
    />
  );
}
