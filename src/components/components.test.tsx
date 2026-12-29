import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { Appeal } from '@/lib/giving';
import { renderWith } from '@/testing/render';

import { GiveForm } from './give-form';
import { NameHoist } from './name-hoist';

const actions = vi.hoisted(() => ({
  give: vi.fn(async (_state: unknown, _form: FormData) => ({ errors: { amount: 'errors.amount' } })),
  changePromise: vi.fn(),
}));
vi.mock('@/actions/giving', () => actions);

const appeal: Appeal = {
  id: '1',
  slug: 'a',
  title: 'A',
  line: '',
  body: '',
  goal: 100_000,
  raised: 50_000,
  buys: [
    { dollars: 5, text: 'buys a fuse' },
    { dollars: 50, text: 'pays for an hour' },
  ],
};

describe('giving', () => {
  it('says what it would do, and sends what was chosen', async () => {
    const { person } = renderWith(<GiveForm appeal={appeal} name="" />);
    expect(screen.getByText(/buys a fuse/)).toBeTruthy();
    await person.click(screen.getByLabelText(/\$100/));
    await person.click(screen.getByLabelText('Every month'));
    expect(screen.getByText(/pays for an hour.*every month/)).toBeTruthy();
    expect(screen.getByRole('img', { name: /60%/ })).toBeTruthy();
    await person.click(screen.getByRole('button', { name: /Give .*\$100.* a month/ }));
    const form = actions.give.mock.calls[0]?.[1];
    expect([form?.get('amount'), form?.get('every')]).toEqual(['100', 'month']);
    expect(await screen.findByText(/between \$2 and \$10,000/)).toBeTruthy();
  });
});

it('hoists a name as it is typed', async () => {
  const { person, container } = renderWith(<NameHoist />);
  await person.type(screen.getByRole('textbox'), 'سامي');
  expect(container.querySelectorAll('svg')).toHaveLength(4);
});
