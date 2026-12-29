import type { Lang } from '@/lib/lang';
import { languageOf } from '@/server/words';

import { Hoist } from './hoist';

export async function SiteFooter({ lang }: { lang: Lang }) {
  const { t } = await languageOf(Promise.resolve({ lang }));
  return (
    <footer className="sea mt-auto">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-8 px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-4">
          <Hoist text="THANK YOU" className="text-[2rem]" />
          <p className="font-display text-2xl text-balance">{t('footer.last')}</p>
        </div>
        <p className="max-w-sm">{t('footer.sample')}</p>
      </div>
      <p lang="en" dir="ltr" className="mx-auto max-w-7xl px-4 pb-6 text-center text-base">
        Made with love by Sherif Fouad
      </p>
    </footer>
  );
}
