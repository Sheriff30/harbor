import type { Metadata } from 'next';
import Link from 'next/link';

import { Lifeboat } from '@/components/lifeboat';
import { LaunchRow } from '@/components/launch-row';
import { NameHoist } from '@/components/name-hoist';
import { Tide } from '@/components/tide';
import { cn } from '@/lib/cn';
import { shareOf } from '@/lib/giving';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getAppeals, getLaunches } from '@/server/station';
import { languageOf } from '@/server/words';
import { buttonLook } from '@/ui';

type Props = { params: Promise<{ lang: string }> };
const WAVES = `M0 14${'q25 -16 50 0t50 0'.repeat(26)}V200H0z`;

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/', title: t('home.title'), description: t('site.description') });
};

export default async function HomePage({ params }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const [appeals, launches] = await Promise.all([getAppeals(lang), getLaunches(lang)]);
  const people = launches.reduce((sum, launch) => sum + launch.people, 0);
  return (
    <>
      <section className="sea relative isolate overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-60 sm:px-6 sm:pt-16 sm:pb-52">
          <h1 className="lg:text-8xl max-w-4xl font-display text-5xl leading-[1.02] text-balance sm:text-7xl rtl:leading-tight">
            {t('home.title')}
          </h1>
          <div className="mt-6 flex flex-col items-start gap-7">
            <p className="max-w-lg text-xl text-pretty">{t('home.text', { launches: launches.length, people })}</p>
            <Link
              href={to(lang, '/appeals/keep-the-light-on')}
              className={cn(
                buttonLook({ size: 'lg' }),
                'bg-[#ffd200] text-lg font-bold text-[#0b1c3f] hover:bg-[#ffe04d]',
              )}
            >
              {t('home.go')}
            </Link>
          </div>
        </div>
        <svg
          viewBox="0 0 1280 200"
          preserveAspectRatio="xMidYMin slice"
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-48 w-full overflow-visible sm:h-56"
        >
          <g transform="translate(-100 66)">
            <path d={WAVES} className="wave-slow" fill="#5c8df0" opacity="0.6" />
          </g>
          <g transform="translate(720 -70) scale(1.75)">
            <g className="bob">
              <Lifeboat />
            </g>
          </g>
          <g transform="translate(-60 92)">
            <path d={WAVES} className="wave" fill="#0b2c7a" />
          </g>
          <g transform="translate(-100 136)">
            <path d={WAVES} className="wave-slow" fill="#081f59" />
          </g>
        </svg>
      </section>

      <section id="appeals" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-16 sm:px-6">
        <h2 className="mb-8 font-display text-4xl text-balance sm:text-5xl">{t('home.appeals')}</h2>
        <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2">
          {appeals.map((appeal) => (
            <li key={appeal.id}>
              <Link href={to(lang, `/appeals/${appeal.slug}`)} className="group block focus-ring">
                <Tide
                  share={shareOf(appeal)}
                  label={t('tide.about', { share: formats.percent(shareOf(appeal)) })}
                  className="aspect-[2/1] w-full"
                />
                <h3 className="mt-4 font-display text-3xl text-balance decoration-3 underline-offset-4 group-hover:underline">
                  {appeal.title}
                </h3>
                <p className="mt-1 text-lg text-pretty text-fg-muted">{appeal.line}</p>
                <p className="mt-2 text-md font-semibold">
                  {t('tide.of', { raised: formats.money(appeal.raised), goal: formats.money(appeal.goal) })}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y-2 border-fg bg-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[2fr_3fr]">
          <div>
            <h2 className="font-display text-4xl text-balance sm:text-5xl">{t('home.flags')}</h2>
            <p className="mt-3 text-lg text-pretty text-fg-muted">{t('home.flagsText')}</p>
          </div>
          <NameHoist />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4 border-b-2 border-fg pb-4">
          <h2 className="font-display text-4xl text-balance sm:text-5xl">{t('home.log')}</h2>
          <Link
            href={to(lang, '/launches')}
            className="text-lg font-semibold text-accent underline underline-offset-4 focus-ring"
          >
            {t('home.logAll')}
          </Link>
        </div>
        <ul>
          {launches.slice(0, 4).map((launch) => (
            <LaunchRow key={launch.id} launch={launch} lang={lang} />
          ))}
        </ul>
      </section>
    </>
  );
}
