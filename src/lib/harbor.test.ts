import { describe, expect, it } from 'vitest';

import { hoistOf, latinOf } from './flags';
import { boughtBy, byYear, shareOf } from './giving';

describe('flags', () => {
  it('there is one for every letter', () => {
    const all = hoistOf('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 26);
    expect(all).toHaveLength(26);
    expect(all.every(({ pieces }) => pieces.length > 0)).toBe(true);
    expect(new Set(all.map(({ pieces }) => JSON.stringify(pieces))).size).toBe(26);
  });
  it('names from anywhere can be hoisted', () => {
    expect([latinOf('سامي'), latinOf('José'), latinOf('Ålesund')]).toEqual(['SAMY', 'JOSE', 'ALESUND']);
    expect(
      hoistOf(' Jo & Al! ')
        .map(({ letter }) => letter)
        .join(''),
    ).toBe('JO AL ');
    expect(hoistOf('')).toEqual([]);
  });
});

describe('giving', () => {
  const buys = [
    { dollars: 5, text: 'a fuse' },
    { dollars: 50, text: 'an hour' },
  ];
  it('says what an amount would pay for', () => {
    expect([boughtBy(buys, 4), boughtBy(buys, 49)?.text, boughtBy(buys, 999)?.text]).toEqual([
      undefined,
      'a fuse',
      'an hour',
    ]);
  });
  it('never fills more than the harbour', () => {
    expect([shareOf({ raised: 50, goal: 200 }), shareOf({ raised: 300, goal: 200 })]).toEqual([0.25, 1]);
  });
  it('adds up each year', () => {
    const gifts = [
      { at: '2025-12-31T10:00:00Z', amount: 100 },
      { at: '2026-01-02T10:00:00Z', amount: 200 },
      { at: '2026-05-02T10:00:00Z', amount: 300 },
    ];
    expect(byYear(gifts).map(({ year, total }) => [year, total])).toEqual([
      ['2026', 500],
      ['2025', 100],
    ]);
  });
});
