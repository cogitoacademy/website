import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Suspense } from 'react';
import { CalendarSkeleton } from '@/components/competition-calendar/calendar-skeleton';
import type { CalendarCompetition } from '@/components/competition-calendar/types';
import NavbarResolver from '@/components/navbar-resolver';
import { getPublicCompetitions, type CalendarLocale } from '@/lib/calendar-api';
import { BASE_URL } from '@/lib/constants';
import { competitionToCalendarCompetition } from '@/lib/transforms/competitionTransform';
import CalendarClient from './calendar';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isId = locale === 'id';

  const title = isId
    ? 'Kalender Lomba Pelajar SMP & SMA'
    : 'Competition Calendar for Middle & High School Students';
  const description = isId
    ? 'Kumpulan lomba pelajar SMP dan SMA, nasional dan internasional: MUN, debat, WSC, esai, bisnis, olimpiade dan lainnya, lengkap dengan tautan resmi.'
    : 'A curated list of national and international competitions for middle and high school students: MUN, debate, WSC, essay, business, olympiads and more, with official links.';

  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: `${BASE_URL}/og-image-cogito.jpg`,
          width: 1200,
          height: 630,
          alt: 'Competition Calendar',
        },
      ],
    },
    twitter: {
      title,
      description,
      images: [`${BASE_URL}/og-image-cogito.jpg`],
    },
    alternates: {
      canonical: `${BASE_URL}/${locale}/calendar`,
      languages: {
        id: `${BASE_URL}/id/calendar`,
        en: `${BASE_URL}/en/calendar`,
        'x-default': `${BASE_URL}/id/calendar`,
      },
    },
  };
}

/* eslint-disable react-compiler/react-compiler -- Server component with JSX in try/catch is intentional for error boundaries */
function isDynamicServerUsage(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'digest' in error &&
    error.digest === 'DYNAMIC_SERVER_USAGE'
  );
}

async function CalendarContent({ locale }: { locale: CalendarLocale }) {
  try {
    const competitions = await getPublicCompetitions(process.env.COGITO_APP_API_URL ?? '', locale);

    const calendarCompetitions: CalendarCompetition[] = competitions.map((competition) =>
      competitionToCalendarCompetition(competition, locale),
    );

    return <CalendarClient initialCompetitions={calendarCompetitions} />;
  } catch (error) {
    if (isDynamicServerUsage(error)) throw error;
    console.error('Failed to fetch competitions:', error);
    return <CalendarClient initialCompetitions={[]} />;
  }
}

type Props = {
  params: Promise<{
    locale: string;
  }>;
};

export default async function CompetitionCalendarPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const calendarLocale: CalendarLocale = locale === 'id' ? 'id' : 'en';

  return (
    <>
      <NavbarResolver />
      <div className="relative z-3 mx-auto max-w-7xl space-y-7 overflow-x-clip px-4 pb-20 md:space-y-15 md:pb-30">
        <div className="space-y-2">
          <h1 className="font-semibold text-2xl text-neutral-1000 sm:text-3xl md:text-4xl lg:text-5xl">
            {locale === 'en' ? (
              <>
                Your Gateway to the
                <span className="font-extrabold text-primary-500 italic">World Stage</span>
              </>
            ) : (
              <>
                Gerbangmu Menuju{' '}
                <span className="font-extrabold text-primary-500 italic">Panggung Dunia</span>
              </>
            )}
          </h1>
          <p className="max-w-2xl text-sm lg:text-base">
            {locale === 'en'
              ? 'From national challenges to global arenas, access a curated list of opportunities tailored for your next big win.'
              : 'Dari kompetisi nasional hingga kancah global, temukan daftar peluang terkurasi yang dirancang khusus untuk target prestasimu berikutnya.'}
          </p>
        </div>
        <Suspense fallback={<CalendarSkeleton locale={locale} />}>
          <CalendarContent locale={calendarLocale} />
        </Suspense>
      </div>
    </>
  );
}
