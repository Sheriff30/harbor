import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Hoist } from '@/components/hoist';
import { PrintButton } from '@/components/promise-card';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getGiving } from '@/server/station';
import { requireUser } from '@/server/user';
import { languageOf } from '@/server/words';
import { buttonLook } from '@/ui';

type Props = { params: Promise<{ lang: string; number: string }>; searchParams: Promise<{ new?: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/gifts', title: t('receipt.title'), isPrivate: true });
};

export default async function ReceiptPage({ params, searchParams }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const { number } = await params;
  await requireUser(lang, `/gifts/${number}`);
  const gift = (await getGiving(lang)).gifts.find((each) => each.number === number);
  if (!gift) notFound();
  const lines = [
    { key: 'receipt.for', value: gift.appeal },
    { key: 'receipt.from', value: gift.name || t('receipt.nobody') },
    { key: 'receipt.date', value: formats.date(gift.at) },
    { key: 'receipt.how', value: t(gift.isMonthly ? 'give.month' : 'give.once') },
    { key: 'receipt.number', value: gift.number },
  ];
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-10 pb-24 sm:px-6">
      <article className="receipt border-2 border-fg">
        <div className="sea flex min-h-48 items-center justify-center p-8">
          <Hoist
            text={gift.name || 'THANK YOU'}
            most={18}
            isNew={!!(await searchParams).new}
            className="justify-center text-[clamp(2.25rem,8vw,4.5rem)]"
          />
        </div>
        <div className="p-6 sm:p-10">
          <h1 className="font-display text-4xl text-balance sm:text-5xl">
            {t('receipt.thanks', { amount: formats.money(gift.amount) })}
          </h1>
          <p className="mt-3 text-lg text-pretty text-fg-muted">{t('receipt.text')}</p>
          <dl className="mt-8">
            {lines.map(({ key, value }) => (
              <div key={key} className="flex flex-wrap justify-between gap-x-6 border-t border-border py-3 text-lg">
                <dt className="text-fg-muted">{t(key)}</dt>
                <dd className="font-semibold">
                  <bdi>{value}</bdi>
                </dd>
              </div>
            ))}
          </dl>
          {gift.message && (
            <p className="mt-6 text-xl">
              <bdi>{gift.message}</bdi>
            </p>
          )}
        </div>
      </article>
      <div className="no-print flex flex-wrap gap-3">
        <PrintButton />
        <Link href={to(lang, '/gifts')} className={buttonLook({ size: 'lg' })}>
          {t('receipt.all')}
        </Link>
      </div>
    </div>
  );
}
