'use client';

import { useState } from 'react';

import { useLanguage } from '@/lib/words-context';

import { Hoist } from './hoist';

/** Anybody's name, the way a ship would say it. */
export function NameHoist() {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  return (
    <div className="flex flex-col gap-6">
      <div className="flex min-h-28 items-center">
        <Hoist text={name.trim() || t('home.flagsStart')} className="text-[clamp(2.5rem,7vw,5.5rem)]" isNew />
      </div>
      <label className="flex max-w-sm flex-col gap-1.5 text-md font-semibold">
        {t('home.flagsName')}
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={16}
          dir="auto"
          autoComplete="off"
          className="h-12 border-2 border-fg bg-canvas px-3 text-lg font-normal focus-ring"
        />
      </label>
    </div>
  );
}
