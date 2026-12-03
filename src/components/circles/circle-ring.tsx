import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, type AvatarSize, type ConsentedPhoto } from './avatar';
import { ringPositions } from './avatar-utils';

export type RingMember = { id: string; name: string; photo?: ConsentedPhoto };

export type CircleRingProps = {
  members: RingMember[];
  /** Accessible description, e.g. "Your table: Anu, Basil and 4 others". */
  label: string;
  /** Diameter in px. */
  size?: number;
  avatarSize?: AvatarSize;
  highlightId?: string;
  /** Short tag under the highlighted avatar, e.g. "You". */
  highlightTag?: string;
  /** The confirmation moment: avatars settle onto the ring with a short spring. */
  animate?: boolean;
  /** Shown on a raised disc in the middle, e.g. a table number. */
  center?: ReactNode;
  className?: string;
};

const MIN = 3;
const MAX = 8;

/**
 * The circle of six (DESIGN.md §1): avatars on a dotted orbit over a soft mesh disc.
 * Pure CSS/SVG; no images needed.
 */
export function CircleRing({
  members,
  label,
  size = 240,
  avatarSize = 48,
  highlightId,
  highlightTag,
  animate = false,
  center,
  className,
}: CircleRingProps) {
  const shown = members.slice(0, MAX);
  const radius = (size - avatarSize) / 2 - 2;
  const positions = ringPositions(Math.max(shown.length, MIN), radius);
  const inner = Math.max(0, radius * 2 - avatarSize - 20);

  return (
    <div
      role="img"
      aria-label={label}
      className={cn('relative shrink-0', className)}
      style={{ width: size, height: size }}
    >
      {/* soft mesh disc behind the orbit */}
      <div
        aria-hidden="true"
        className="absolute rounded-pill bg-mesh opacity-90"
        style={{ inset: avatarSize / 2 - 6 }}
      />
      <svg aria-hidden="true" className="absolute inset-0" viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--ink-muted)"
          strokeOpacity={0.35}
          strokeWidth={1.5}
          strokeDasharray="1 7"
          strokeLinecap="round"
        />
      </svg>

      {center ? (
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill bg-surface text-center shadow-soft"
          style={{ width: inner, height: inner }}
        >
          {center}
        </div>
      ) : null}

      {shown.map((m, i) => {
        const p = positions[i]!;
        const isHighlight = m.id === highlightId;
        const style = {
          '--ring-x': `${p.x}px`,
          '--ring-y': `${p.y}px`,
          animationDelay: animate ? `${120 + i * 60}ms` : undefined,
          transform: animate
            ? undefined
            : `translate(calc(-50% + ${p.x}px), calc(-50% + ${p.y}px))`,
        } as CSSProperties;
        return (
          <div
            key={m.id}
            className={cn(
              'absolute top-1/2 left-1/2 flex flex-col items-center',
              animate && 'animate-ring-settle',
            )}
            style={style}
          >
            <span className="rounded-pill shadow-soft">
              <Avatar
                id={m.id}
                name={m.name}
                photo={m.photo}
                size={avatarSize}
                highlight={isHighlight}
                bordered
                decorative
              />
            </span>
            {isHighlight && highlightTag ? (
              <span className="absolute -bottom-3 rounded-pill bg-cta px-2 text-[11px] leading-5 font-bold text-cta-ink">
                {highlightTag}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/** Logo mark: six dots on a ring, one coral. Decorative unless a label is given. */
export function CircleMark({ size = 32, label }: { size?: number; label?: string }) {
  const r = size * 0.34;
  const dot = size * 0.12;
  const pts = ringPositions(6, r);
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--ink)"
        strokeWidth={size * 0.04}
      />
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={size / 2 + p.x}
          cy={size / 2 + p.y}
          r={dot}
          fill={i === 0 ? 'var(--coral)' : 'var(--ink)'}
          stroke="var(--bg)"
          strokeWidth={size * 0.05}
        />
      ))}
    </svg>
  );
}
