import type { Metadata } from 'next';

import { LaunchRow } from '@/components/launch-row';
import { metadataOf } from '@/server/metadata';
import { getLaunches } from '@/server/station';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/launches', title: t('launches.title'), description: t('launches.text') });
};

/** Dark from eight in the evening until six in the morning. */
const isNight = (hour: number) => hour < 6 || hour >= 20;

export default async function LaunchesPage({ params }: Props) {
  const { lang, t } = await languageOf(params);
  const launches = await getLaunches(lang);
  const nights = launches.filter(({ hour }) => isNight(hour)).length;
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-24 sm:px-6">
      <h1 className="font-display text-5xl text-balance sm:text-7xl">{t('launches.title')}</h1>
      <p className="mt-3 max-w-xl text-xl text-pretty text-fg-muted">{t('launches.text')}</p>
      <figure className="my-10">
        <svg
          viewBox="0 0 960 110"
          role="img"
          aria-label={t('launches.chart', { count: launches.length, nights })}
          className="w-full max-sm:h-28"
          preserveAspectRatio="none"
        >
          <rect width="960" height="80" fill="#ffd200" />
          <path d="M0 0h240v80H0zM800 0h160v80H800z" fill="#0b2c7a" />
          {launches.map(({ id, hour, minutes }) => (
            <rect
              key={id}
              x={hour * 40}
              y="0"
              width={Math.max(5, (minutes / 60) * 40)}
              height="80"
              fill="#d3212d"
              stroke="#ffffff"
              strokeWidth="2"
            />
          ))}
        </svg>
        <div
          dir="ltr"
          aria-hidden="true"
          className="-mt-6 flex justify-between text-base font-semibold tabular-nums sm:-mt-4"
        >
          {['00', '06', '12', '18', '24'].map((hour) => (
            <span key={hour}>{hour}:00</span>
          ))}
        </div>
        <figcaption className="mt-4 max-w-xl text-lg text-pretty">
          {t('launches.caption', { nights, count: launches.length })}
        </figcaption>
      </figure>
      <ul className="border-t-2 border-fg">
        {launches.map((launch) => (
          <LaunchRow key={launch.id} launch={launch} lang={lang} />
        ))}
      </ul>
    </div>
  );
}
