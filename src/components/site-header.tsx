import Link from 'next/link';

import { type Lang, to } from '@/lib/lang';
import { getGiving } from '@/server/station';
import { getUser } from '@/server/user';
import { languageOf } from '@/server/words';

import { AccountMenu } from './account-menu';
import { LanguageLink } from './language-link';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';

export async function SiteHeader({ lang }: { lang: Lang }) {
  const { t } = await languageOf(Promise.resolve({ lang }));
  const [user, { gifts }] = await Promise.all([getUser(), getGiving(lang)]);
  const links = [
    { path: '/#appeals', key: 'nav.appeals', count: 0 },
    { path: '/launches', key: 'nav.launches', count: 0 },
    { path: '/gifts', key: 'nav.gifts', count: gifts.length },
  ];
  return (
    <header className="sea">
      <a href="#main" className="sr-only z-50 bg-surface p-3 text-fg focus-ring focus:not-sr-only focus:absolute">
        {t('site.skip')}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 px-4 py-3 sm:px-6">
        <span className="[&_*]:text-inherit">
          <Logo lang={lang} name={t('site.name')} />
        </span>
        <nav
          aria-label={t('site.main')}
          className="flex items-center max-md:order-4 max-md:-mx-3 max-md:w-full md:ms-6"
        >
          {links.map(({ path, key, count }) => (
            <Link
              key={path}
              href={to(lang, path)}
              className="flex items-center gap-1.5 px-3 py-2 text-md font-semibold whitespace-nowrap decoration-2 underline-offset-8 focus-ring hover:underline"
            >
              {t(key)}
              {count > 0 && (
                <span
                  key={count}
                  className="flex h-5 min-w-5 animate-in items-center justify-center bg-[#ffd200] px-1 text-2xs font-bold text-[#0b1c3f] tabular-nums zoom-in-50"
                >
                  {count}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="on-sea ms-auto flex items-center">
          <LanguageLink />
          <ThemeToggle />
          <div className="ms-2">
            <AccountMenu user={user} />
          </div>
        </div>
      </div>
    </header>
  );
}
