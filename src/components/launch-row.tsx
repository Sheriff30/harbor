import type { Lang } from '@/lib/lang';
import type { getLaunches } from '@/server/station';
import { languageOf } from '@/server/words';

type Launch = Awaited<ReturnType<typeof getLaunches>>[number];
export async function LaunchRow({ launch, lang }: { launch: Launch; lang: Lang }) {
  const { t, formats } = await languageOf(Promise.resolve({ lang }));
  return (
    <li className="grid gap-x-6 gap-y-1 border-b border-border py-5 sm:grid-cols-[9rem_1fr_auto]">
      <p>
        <span className="block font-display text-2xl tabular-nums">{launch.at.slice(11, 16)}</span>
        <span className="text-fg-muted">{formats.date(launch.at.slice(0, 10), 'day')}</span>
      </p>
      <p className="max-w-2xl text-lg text-pretty">{launch.text}</p>
      <p className="text-base text-fg-muted sm:text-end">
        <span className="block font-semibold text-fg">{t('launches.home', { count: launch.people })}</span>
        {t('launches.out', { count: launch.minutes })}, {t('launches.force', { force: launch.force })}
      </p>
    </li>
  );
}
