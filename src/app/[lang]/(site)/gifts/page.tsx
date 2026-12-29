import type { Metadata } from 'next';
import Link from 'next/link';
import { LifeBuoy } from 'lucide-react';

import { openDemo } from '@/actions/giving';
import { HiddenFields } from '@/components/auth-heading';
import { PromiseCard } from '@/components/promise-card';
import { byYear } from '@/lib/giving';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getGiving } from '@/server/station';
import { languageOf } from '@/server/words';
import { buttonLook, Empty, SubmitButton } from '@/ui';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/gifts', title: t('nav.gifts'), isPrivate: true });
};

export default async function GiftsPage({ params }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const { gifts, promises } = await getGiving(lang);
  if (!gifts.length)
    return (
      <Empty icon={<LifeBuoy />} title={t('gifts.empty')} text={t('gifts.emptyText')} className="py-28">
        <Link href={to(lang, '/#appeals')} className={buttonLook({ size: 'lg' })}>
          {t('gifts.see')}
        </Link>
        <form action={openDemo}>
          <HiddenFields lang={lang} />
          <SubmitButton variant="outline" size="lg">
            {t('gifts.demo')}
          </SubmitButton>
        </form>
      </Empty>
    );
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-10 pb-24 sm:px-6">
      <h1 className="font-display text-5xl">{t('nav.gifts')}</h1>
      {promises.length > 0 && (
        <section className="mt-8 flex flex-col gap-3" aria-label={t('promise.title')}>
          {promises.map((promise) => (
            <PromiseCard key={promise.id} promise={promise} />
          ))}
        </section>
      )}
      {byYear(gifts).map(({ year, gifts: given, total }) => (
        <section key={year} className="mt-12">
          <h2 className="flex items-baseline justify-between border-b-2 border-fg pb-2 font-display text-3xl">
            {year} <span>{formats.money(total)}</span>
          </h2>
          <ul>
            {given.map((gift) => (
              <li key={gift.id} className="border-b border-border">
                <Link
                  href={to(lang, `/gifts/${gift.number}`)}
                  className="group flex items-center justify-between gap-4 py-4 focus-ring"
                >
                  <span className="min-w-0">
                    <span className="block text-lg font-semibold decoration-2 underline-offset-4 group-hover:underline">
                      {gift.appeal}
                    </span>
                    <span className="text-fg-muted">
                      {formats.date(gift.at)}
                      {gift.isMonthly && `, ${t('gifts.monthly')}`}
                    </span>
                  </span>
                  <span className="shrink-0 text-xl font-semibold tabular-nums">{formats.money(gift.amount)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
