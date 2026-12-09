import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { FaqSection } from '@/components/landing/faq-section';
import { FAQJsonLd } from '@/components/seo/json-ld';
import { BASE_URL } from '@/lib/constants';
import { getPublicFaq } from '@/lib/faq';
import { tryLoadPublicFaq } from '@/lib/faq-api';
import type { FaqLocale } from '@/types/faq';

// FAQ entries live in the app database and change without a marketing deploy.
// Render on demand so a build-time API failure or an empty result can never be
// frozen into the prerendered page.
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isId = locale === 'id';
  const title = isId ? 'FAQ Kelas Lomba Cogito Academy' : 'Cogito Academy Competition Class FAQ';
  const description = isId
    ? 'Jawaban seputar kelas lomba Cogito Academy: format kelas, jumlah pertemuan, tutor, kelas online dan offline Surabaya, dan cara mulai belajar.'
    : 'Answers about Cogito Academy competition classes: class format, number of sessions, tutors, online and offline classes in Surabaya, and how to start learning.';

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: `${BASE_URL}/${locale}/faq`,
      languages: {
        id: `${BASE_URL}/id/faq`,
        en: `${BASE_URL}/en/faq`,
        'x-default': `${BASE_URL}/id/faq`,
      },
    },
  };
}

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== 'en' && locale !== 'id') notFound();
  setRequestLocale(locale);

  const faqLocale: FaqLocale = locale;
  const result = await tryLoadPublicFaq(() => getPublicFaq(faqLocale, 'full'));

  if (result.status === 'failure') {
    console.error('Full FAQ request failed', result.error);
    return <FaqSection items={[]} hasError />;
  }

  const { items } = result;

  return (
    <>
      <FAQJsonLd items={items} />
      <FaqSection items={items} />
    </>
  );
}
