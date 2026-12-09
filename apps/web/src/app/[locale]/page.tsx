import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { HeroSection } from '@/components/landing/hero-section';
import { MethodsSection } from '@/components/landing/methods-section';
// import { PartnersCarousel } from "@/components/landing/partners-carousel";
import { RecordsSection } from '@/components/landing/records-section';
import { SkillsSection } from '@/components/landing/skills-section';
import { TestimonialsSection } from '@/components/landing/testimonials-section';
import FaqSectionV2 from '@/components/landing/faq-v2-section';
import Cta from '../../components/landing/cta';
import { BASE_URL } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isId = locale === 'id';
  const title = isId
    ? 'Cogito Academy: Les MUN, Debat, WSC & Lomba Pelajar'
    : 'Cogito Academy: Model UN, Debate & Competition Coaching';
  const description = isId
    ? "Pelatihan lomba MUN, World Scholar's Cup, debat, public speaking, esai dan lomba lainnya bersama #TutorJuara. Online se-Indonesia dan offline di Surabaya."
    : "Coaching for students 12-18: Model UN, World Scholar's Cup, debate, public speaking, essays and more, with champion tutors. Online or in Surabaya.";

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: `${BASE_URL}/${locale}`,
      languages: {
        id: `${BASE_URL}/id`,
        en: `${BASE_URL}/en`,
        'x-default': `${BASE_URL}/id`,
      },
    },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="w-full overflow-x-clip bg-background-cream">
      <HeroSection />
      {/*<PartnersCarousel />*/}
      <MethodsSection />
      <SkillsSection />
      <RecordsSection />
      <TestimonialsSection />
      {/*<FaqSection />*/}
      <FaqSectionV2 />
      <Cta />
    </div>
  );
}
