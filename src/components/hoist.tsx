import type { CSSProperties } from 'react';

import { cn } from '@/lib/cn';
import { hoistOf } from '@/lib/flags';

/** A word in signal flags, on a line. */
export const Hoist = ({
  text,
  most,
  isNew,
  className,
}: {
  text: string;
  most?: number;
  isNew?: boolean;
  className?: string;
}) => (
  <>
    <span className="sr-only">{text}</span>
    <span
      aria-hidden="true"
      dir="ltr"
      className={cn('flex flex-wrap gap-y-1.5 text-[3rem]', isNew && 'hoisting', className)}
    >
      {hoistOf(text, most).map(({ letter, pieces }, index) => (
        <span
          key={`${index}${letter}`}
          className="flag-slot border-t-2 border-current pe-[0.1em]"
          style={{ '--n': index } as CSSProperties}
        >
          {pieces.length ? (
            <svg viewBox="0 0 60 60" className="flag size-[1em] drop-shadow-sm">
              {pieces.map(([color, path], at) => (
                <path key={at} d={path} fill={color} />
              ))}
              <path
                d={letter === 'A' || letter === 'B' ? 'M0 0h60L45 30l15 30H0z' : 'M0 0h60v60H0z'}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.5"
                strokeWidth="1.5"
              />
            </svg>
          ) : (
            <span className="block w-[0.4em]" />
          )}
        </span>
      ))}
    </span>
  </>
);
