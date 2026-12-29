'use client';

import { changePromise } from '@/actions/giving';
import type { Promised } from '@/lib/giving';
import { useLanguage } from '@/lib/words-context';
import { ActionForm, Button, Dialog, Field, SubmitButton } from '@/ui';

export function PromiseCard({ promise }: { promise: Promised }) {
  const { t, formats } = useLanguage();
  const isOn = promise.status === 'on';
  const hidden = (status: string) => (
    <>
      <input type="hidden" name="promise" value={promise.id} />
      <input type="hidden" name="status" value={status} />
    </>
  );
  const amount = <input type="hidden" name="amount" value={promise.amount / 100} />;
  return (
    <div className="flex flex-wrap items-center justify-between gap-5 border-2 border-fg p-5 sm:p-6">
      <div>
        <p className="font-display text-3xl">{t('promise.monthly', { amount: formats.money(promise.amount) })}</p>
        <p className="text-lg">{promise.appeal}</p>
        <p className="text-fg-muted">
          {isOn ? t('promise.next', { date: formats.date(promise.nextOn) }) : t('promise.paused')}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <ActionForm action={changePromise}>
          {hidden(isOn ? 'paused' : 'on')}
          {amount}
          <SubmitButton variant={isOn ? 'outline' : 'accent'}>
            {t(isOn ? 'promise.pause' : 'promise.resume')}
          </SubmitButton>
        </ActionForm>
        <Dialog trigger={<Button variant="outline">{t('promise.change')}</Button>} title={t('promise.changeTitle')}>
          <ActionForm action={changePromise} className="flex flex-col gap-4">
            {hidden(promise.status)}
            <Field
              name="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              label={t('promise.amount')}
              defaultValue={promise.amount / 100}
              dir="ltr"
            />
            <SubmitButton className="self-end">{t('common.save')}</SubmitButton>
          </ActionForm>
        </Dialog>
        <Dialog
          trigger={<Button variant="ghost">{t('promise.stop')}</Button>}
          title={t('promise.stopTitle')}
          text={t('promise.stopText')}
        >
          <ActionForm action={changePromise} className="flex flex-wrap justify-end gap-2">
            {hidden('over')}
            {amount}
            <SubmitButton variant="danger">{t('promise.stopYes')}</SubmitButton>
          </ActionForm>
        </Dialog>
      </div>
    </div>
  );
}

export function PrintButton() {
  const { t } = useLanguage();
  return (
    <Button variant="outline" size="lg" onClick={() => window.print()}>
      {t('receipt.print')}
    </Button>
  );
}
