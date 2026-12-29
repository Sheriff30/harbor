import { cn } from '@/lib/cn';

import { Lifeboat } from './lifeboat';

const WAVES = `M0 10${'q25 -14 50 0t50 0'.repeat(9)}V400H0z`;
const [LOW, HIGH] = [192, 92];
/** An appeal, as a harbour: what has come in is the tide, and it lifts the boat. */
export const Tide = ({ share, label, className }: { share: number; label: string; className?: string }) => {
  const level = LOW - share * (LOW - HIGH);
  // She sits on her cradle until the water reaches her.
  const boat = Math.min(level, 170);
  return (
    <svg
      viewBox="0 0 400 220"
      direction="ltr"
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMax slice"
      className={cn('bg-[#d9e9fb] dark:bg-[#122a5e]', className)}
    >
      <path d="M0 60h64v200H0z" fill="#56617c" />
      <path d="M0 54h72v10H0z" fill="#3a4663" />
      <path d="M138 220l18-36h104l18 36M178 220l8-36M238 220l-8-36" stroke="#56617c" strokeWidth="7" fill="none" />
      <g className="water" style={{ transform: `translate(128px, ${boat - 75}px) scale(0.72)` }}>
        <g className={share > 0.18 ? 'bob' : undefined}>
          <Lifeboat />
        </g>
      </g>
      <g className="water" style={{ transform: `translateY(${level - 6}px)` }}>
        <g transform="translate(0 -4)">
          <path d={WAVES} className="wave-slow" fill="#5c8df0" opacity="0.55" />
        </g>
        <path d={WAVES} className="wave" fill="#1746b0" opacity="0.86" />
      </g>
      {[0, 25, 50, 75, 100].map((mark) => {
        const y = LOW - (mark / 100) * (LOW - HIGH);
        return (
          <g key={mark} fill="#ffffff">
            <path d={`M46 ${y - 1.5}h18v3H46z`} />
            <text x="40" y={y + 5} fontSize="13" fontWeight="700" textAnchor="end">
              {mark}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
