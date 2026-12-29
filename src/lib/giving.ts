export const AMOUNTS = [10, 25, 50, 100] as const;
export const [LEAST, MOST] = [2, 10_000] as const;
export type Buys = { dollars: number; text: string };

export type Appeal = {
  id: string;
  slug: string;
  title: string;
  line: string;
  body: string;
  goal: number;
  raised: number;
  buys: Buys[];
};
export type Gift = {
  id: string;
  number: string;
  amount: number;
  name: string;
  message: string;
  at: string;
  appeal: string;
  isMonthly: boolean;
};
export type Promised = { id: string; amount: number; status: 'on' | 'paused' | 'over'; nextOn: string; appeal: string };

export const shareOf = ({ raised, goal }: Pick<Appeal, 'raised' | 'goal'>) => Math.min(1, raised / goal);
/** The largest thing an amount would pay for. */
export const boughtBy = (buys: Buys[], dollars: number) => buys.findLast((each) => each.dollars <= dollars);

/** What was given in each year, the latest first. */
export const byYear = <T extends Pick<Gift, 'at' | 'amount'>>(gifts: T[]) => {
  const years = Map.groupBy(gifts, ({ at }) => at.slice(0, 4));
  return [...years]
    .map(([year, given]) => ({ year, gifts: given, total: given.reduce((sum, { amount }) => sum + amount, 0) }))
    .sort((a, b) => b.year.localeCompare(a.year));
};
