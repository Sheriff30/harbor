'use client';

import { useState } from 'react';

import { give } from '@/actions/giving';
import { cn } from '@/lib/cn';
import { AMOUNTS, type Appeal, boughtBy, LEAST, MOST, shareOf } from '@/lib/giving';
import { useLanguage } from '@/lib/words-context';
import { ActionForm, Field, SubmitButton, useFormState } from '@/ui';

import { Tide } from './tide';

const PILL =
  'flex h-12 cursor-pointer items-center justify-center border-2 border-border-strong px-2 font-semibold transition-colors has-checked:border-fg has-checked:bg-fg has-checked:text-canvas has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent hover:border-fg';

function Amount({ dollars, onChange }: { dollars: string; onChange: (dollars: string) => void }) {
  const { t, formats } = useLanguage();
  const { errors } = useFormState();
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{t('give.amount')}</legend>
      <div className="grid grid-cols-4 gap-2">
        {AMOUNTS.map((each) => (
          <label key={each} className={PILL}>
            <input
              type="radio"
              name="chip"
              value={each}
              checked={dollars === String(each)}
              onChange={() => onChange(String(each))}
              className="sr-only"
            />
            {formats.money(each * 100)}
          </label>
        ))}
      </div>
      <label className="mt-2 flex items-center gap-3 font-semibold">
        {t('give.other')}
        <span className="relative grow" dir="ltr">
          <span className="absolute inset-y-0 start-3 flex items-center text-fg-muted">$</span>
          <input
            type="number"
            name="amount"
            inputMode="decimal"
            min={LEAST}
            max={MOST}
            step="0.01"
            value={dollars}
            onChange={(event) => onChange(event.target.value)}
            aria-invalid={errors?.amount ? true : undefined}
            aria-describedby="amount-note"
            className="h-12 w-full border-2 focus-ring-input state-invalid border-border-strong bg-canvas ps-8 pe-3 text-lg tabular-nums"
          />
        </span>
      </label>
      <p id="amount-note" className={cn('mt-1 text-sm text-danger', !errors?.amount && 'hidden')}>
        {errors?.amount && t(errors.amount)}
      </p>
    </fieldset>
  );
}

/** How much, how often, from whom. The tide shows where it would bring us. */
export function GiveForm({ appeal, name }: { appeal: Appeal; name: string }) {
  const { t, lang, formats } = useLanguage();
  const [dollars, setDollars] = useState('25');
  const [every, setEvery] = useState<'once' | 'month'>('once');
  const cents = Math.round((Number(dollars) || 0) * 100);
  const bought = boughtBy(appeal.buys, cents / 100);
  const after = shareOf({ goal: appeal.goal, raised: appeal.raised + cents });
  return (
    <div className="border-2 border-fg">
      {/* The gift alone would hardly show in a harbour: the water jumps a little more than it should, and the words are exact. */}
      <Tide
        share={Math.min(1, after + (cents ? 0.03 : 0))}
        label={t('tide.about', { share: formats.percent(after) })}
        className="aspect-[2/1] w-full"
      />
      <ActionForm action={give} className="flex flex-col gap-6 p-5 sm:p-8">
        <input type="hidden" name="appeal" value={appeal.id} />
        <input type="hidden" name="lang" value={lang} />
        <fieldset className="grid grid-cols-2 gap-2">
          <legend className="sr-only">{t('give.every')}</legend>
          {(['once', 'month'] as const).map((each) => (
            <label key={each} className={PILL}>
              <input
                type="radio"
                name="every"
                value={each}
                checked={every === each}
                onChange={() => setEvery(each)}
                className="sr-only"
              />
              {t(`give.${each}`)}
            </label>
          ))}
        </fieldset>
        <Amount dollars={dollars} onChange={setDollars} />
        <p aria-live="polite" className="min-h-14 text-lg text-pretty">
          {bought && (
            <>
              <strong>{formats.money(cents)}</strong> {bought.text}
              {every === 'month' && ` ${t('give.eachMonth')}`}.
            </>
          )}
        </p>
        <Field
          name="name"
          label={t('give.name')}
          hint={t('give.nameHint')}
          dir="auto"
          maxLength={80}
          autoComplete="given-name"
          defaultValue={name}
        />
        <Field name="message" label={t('give.message')} dir="auto" maxLength={200} />
        <SubmitButton size="lg" className="bg-[#ffd200] text-lg font-bold text-[#0b1c3f] hover:bg-[#ffe04d]">
          {t(every === 'month' ? 'give.goMonthly' : 'give.go', { amount: formats.money(cents) })}
        </SubmitButton>
        <p className="text-base text-fg-muted">{t('give.sample')}</p>
      </ActionForm>
    </div>
  );
}
