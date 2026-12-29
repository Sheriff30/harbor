import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { GiveForm } from '@/components/give-form';
import { Hoist } from '@/components/hoist';
import { shareOf } from '@/lib/giving';
import { metadataOf } from '@/server/metadata';
import { getAppeals, getSupporters } from '@/server/station';
import { getUser } from '@/server/user';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string; slug: string }> };

const findAppeal = async (params: Props['params']) => {
  const language = await languageOf(params);
  const { slug } = await params;
  const appeal = (await getAppeals(language.lang)).find((each) => each.slug === slug);
  if (!appeal) notFound();
  return { ...language, appeal };
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, appeal } = await findAppeal(params);
  return metadataOf({ lang, path: `/appeals/${appeal.slug}`, title: appeal.title, description: appeal.line });
};

export default async function AppealPage({ params }: Props) {
  const { lang, t, formats, appeal } = await findAppeal(params);
  const [supporters, user] = await Promise.all([getSupporters(appeal.id, lang), getUser()]);
  const now = new Date().getTime();
  return (
    <div className="mx-auto grid max-w-6xl items-start gap-12 px-4 pt-10 pb-24 sm:px-6 lg:grid-cols-[1fr_27rem] lg:gap-16">
      <div>
        <h1 className="font-display text-5xl leading-[1.05] text-balance sm:text-6xl rtl:leading-snug">
          {appeal.title}
        </h1>
        <p className="mt-4 text-2xl text-pretty">{appeal.line}</p>
        <p className="mt-6 border-y-2 border-fg py-4 text-lg font-semibold">
          {t('tide.of', { raised: formats.money(appeal.raised), goal: formats.money(appeal.goal) })},{' '}
          {formats.percent(shareOf(appeal))}
        </p>
        <div className="mt-6 flex max-w-prose flex-col gap-4 text-lg leading-relaxed text-pretty">
          {appeal.body.split('\n\n').map((part, index) => (
            <p key={index}>{part}</p>
          ))}
        </div>
        <h2 className="mt-12 font-display text-3xl">{t('appeal.buys')}</h2>
        <dl className="mt-3">
          {appeal.buys.map(({ dollars, text }) => (
            <div key={dollars} className="flex gap-5 border-b border-border py-3 text-lg">
              <dt className="w-16 shrink-0 font-display text-2xl">{formats.money(dollars * 100)}</dt>
              <dd className="self-center">{text}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mt-12 font-display text-3xl">{t('appeal.who')}</h2>
        <ul className="mt-3">
          {supporters.map((each) => (
            <li key={each.id} className="flex flex-col gap-2 border-b border-border py-5">
              <Hoist text={each.name} most={24} className="text-[1.75rem]" />
              {each.message && <p className="text-xl text-pretty">{each.message}</p>}
              <p className="text-fg-muted">
                {each.name}, {formats.money(each.amount)}, {formats.ago(each.at, now)}
              </p>
            </li>
          ))}
        </ul>
      </div>
      <section aria-label={t('give.title')} className="max-lg:row-start-1 max-lg:mt-0 lg:sticky lg:top-6">
        <GiveForm appeal={appeal} name={user?.name ?? ''} />
      </section>
    </div>
  );
}
