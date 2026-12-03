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
  /** The confirmation moment: avatars settle onto the ring with a short spring. */
  animate?: boolean;
  /** Shown in the middle, e.g. a table number. */
  center?: ReactNode;
  className?: string;
};

const MIN = 3;
const MAX = 8;

export function CircleRing({
  members,
  label,
  size = 240,
  avatarSize = 48,
  highlightId,
  animate = false,
  center,
  className,
}: CircleRingProps) {
  const shown = members.slice(0, MAX);
  const radius = (size - avatarSize) / 2;
  const positions = ringPositions(Math.max(shown.length, MIN), radius);

  return (
    <div
      role="img"
      aria-label={label}
      className={cn('relative shrink-0', className)}
      style={{ width: size, height: size }}
    >
      <svg aria-hidden="true" className="absolute inset-0" viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--line)"
          strokeWidth={2}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius - avatarSize / 2 - 8}
          fill="var(--surface-2)"
        />
      </svg>

      {center ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center text-center"
        >
          {center}
        </div>
      ) : null}

      {shown.map((m, i) => {
        const p = positions[i]!;
        const style = {
          '--ring-x': `${p.x}px`,
          '--ring-y': `${p.y}px`,
          animationDelay: animate ? `${i * 45}ms` : undefined,
          transform: animate
            ? undefined
            : `translate(calc(-50% + ${p.x}px), calc(-50% + ${p.y}px))`,
        } as CSSProperties;
        return (
          <div
            key={m.id}
            className={cn('absolute top-1/2 left-1/2', animate && 'animate-ring-settle')}
            style={style}
          >
            <Avatar
              id={m.id}
              name={m.name}
              photo={m.photo}
              size={avatarSize}
              highlight={m.id === highlightId}
              decorative
            />
          </div>
        );
      })}
    </div>
  );
}

/** Logo mark: six ink dots on a ring, one coral. Decorative unless a label is given. */
export function CircleMark({ size = 32, label }: { size?: number; label?: string }) {
  const r = size * 0.36;
  const dot = size * 0.13;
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
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={size / 2 + p.x}
          cy={size / 2 + p.y}
          r={dot}
          fill={i === 0 ? 'var(--coral)' : 'var(--ink)'}
        />
      ))}
    </svg>
  );
}
