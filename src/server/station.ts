import 'server-only';

import { cache } from 'react';
import { z } from 'zod';

import type { Appeal, Gift, Promised } from '@/lib/giving';
import type { Lang } from '@/lib/lang';

import { supabase } from './supabase';
import { getUser } from './user';

const Buys = z.array(z.object({ dollars: z.number(), en: z.string(), ar: z.string() })).catch([]);

const getRows = cache(async () => {
  const db = await supabase();
  const user = await getUser();
  const [appeals, gifts, promises] = await Promise.all([
    db.from('appeals').select('*').order('position'),
    user ? db.from('gifts').select('*').order('at', { ascending: false }) : { data: [], error: null },
    user ? db.from('promises').select('*').neq('status', 'over').order('made_at') : { data: [], error: null },
  ]);
  const error = appeals.error ?? gifts.error ?? promises.error;
  if (error) throw error;
  return { appeals: appeals.data ?? [], gifts: gifts.data ?? [], promises: promises.data ?? [] };
});

/** The appeals, with what this visitor has put in counted. */
export const getAppeals = cache(async (lang: Lang): Promise<Appeal[]> => {
  const { appeals, gifts } = await getRows();
  const isAr = lang === 'ar';
  return appeals.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: isAr ? row.title_ar : row.title,
    line: isAr ? row.line_ar : row.line,
    body: isAr ? row.body_ar : row.body,
    goal: row.goal,
    raised: gifts.reduce((sum, gift) => sum + (gift.appeal_id === row.id ? gift.amount : 0), row.already),
    buys: Buys.parse(row.buys).map(({ dollars, en, ar }) => ({ dollars, text: isAr ? ar : en })),
  }));
});

export const getGiving = cache(async (lang: Lang): Promise<{ gifts: Gift[]; promises: Promised[] }> => {
  const { gifts, promises } = await getRows();
  const titles = new Map((await getAppeals(lang)).map(({ id, title }) => [id, title]));
  return {
    gifts: gifts.map((row) => ({
      id: row.id,
      number: row.number,
      amount: row.amount,
      name: row.name,
      message: row.message,
      at: row.at,
      appeal: titles.get(row.appeal_id) ?? '',
      isMonthly: row.promise_id !== null,
    })),
    promises: promises.map((row) => ({
      id: row.id,
      amount: row.amount,
      status: row.status === 'paused' ? 'paused' : 'on',
      nextOn: row.next_on,
      appeal: titles.get(row.appeal_id) ?? '',
    })),
  };
});

export const getSupporters = cache(async (appeal: string, lang: Lang) => {
  const { data, error } = await (
    await supabase()
  )
    .from('supporters')
    .select('*')
    .eq('appeal_id', appeal)
    .order('at', { ascending: false });
  if (error) throw error;
  const isAr = lang === 'ar';
  return data.map((row) => ({
    id: row.id,
    name: isAr ? row.name_ar : row.name,
    message: isAr ? row.message_ar : row.message,
    amount: row.amount,
    at: row.at,
  }));
});

export const getLaunches = cache(async (lang: Lang) => {
  const { data, error } = await (await supabase()).from('launches').select('*').order('at', { ascending: false });
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    at: row.at,
    hour: Number(row.at.slice(11, 13)) + Number(row.at.slice(14, 16)) / 60,
    minutes: row.minutes,
    people: row.people,
    force: row.force,
    text: lang === 'ar' ? row.text_ar : row.text,
  }));
});
