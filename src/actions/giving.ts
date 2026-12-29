'use server';

import { refresh, revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { type FormAction, readForm, typedIn } from '@/lib/form';
import { LEAST, MOST } from '@/lib/giving';
import { DEFAULT_LANG, isLang, to } from '@/lib/lang';
import { supabase } from '@/server/supabase';
import { ensureUser } from '@/server/user';

const langOf = (form: FormData) => {
  const lang = form.get('lang');
  return typeof lang === 'string' && isLang(lang) ? lang : DEFAULT_LANG;
};
/** Dollars as they are typed, in cents. */
const Dollars = z.coerce
  .number('errors.amount')
  .min(LEAST, 'errors.amount')
  .max(MOST, 'errors.amount')
  .transform((dollars) => Math.round(dollars * 100));
const PROBLEMS: Record<string, string> = { too_many: 'errors.tooMany', wrong_amount: 'errors.amount' };

export const give: FormAction = async (_state, form) => {
  const schema = z.object({
    appeal: z.uuid(),
    amount: Dollars,
    every: z.enum(['once', 'month']),
    name: z.string().trim().max(80, 'errors.long'),
    message: z.string().trim().max(200, 'errors.long'),
  });
  const { data, failed } = readForm(schema, form);
  if (failed) return failed;
  await ensureUser();
  const { every, ...gift } = data;
  const { data: number, error } = await (await supabase()).rpc('give', { ...gift, monthly: every === 'month' });
  if (error) return { problem: PROBLEMS[error.message] ?? 'errors.connection', values: typedIn(form) };
  revalidatePath('/', 'layout');
  redirect(`${to(langOf(form), `/gifts/${number}`)}?new=1`);
};

export const changePromise: FormAction = async (_state, form) => {
  const { data, failed } = readForm(
    z.object({ promise: z.uuid(), status: z.enum(['on', 'paused', 'over']), amount: Dollars }),
    form,
  );
  if (failed) return failed;
  const { data: isDone, error } = await (await supabase()).rpc('change_promise', data);
  if (error || !isDone) return { problem: 'errors.connection' };
  refresh();
  return { done: `promise.done.${data.status}` };
};

export const openDemo = async (form: FormData) => {
  const lang = langOf(form);
  await ensureUser();
  await (await supabase()).rpc('fill_demo', { language: lang });
  revalidatePath('/', 'layout');
  redirect(to(lang, '/gifts'));
};
