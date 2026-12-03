import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { ringPositions } from './avatar-utils';

export type EventCardProps = {
  title: string;
  /** Already formatted for Asia/Kolkata, e.g. from formatEventDate(). */
  dateLabel: string;
  place: string;
  /** One short line, e.g. "Tables of six · ₹99". */
  meta?: string;
  action: { label: string; href: string };
  /** Only consented or licensed photos. Without one, the card shows mesh + ring art. */
  photo?: { src: string; alt: string };
  className?: string;
};

/** Format an event start for display in IST (stored in UTC, spec §0). */
export function formatEventDate(startsAt: Date | string, locale = 'en-IN'): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(startsAt));
}

const art = [
  'var(--peach)',
  'var(--sky)',
  'var(--blush)',
  'var(--lilac)',
  'var(--sky)',
  'var(--peach)',
];

/** Six pastel circles on an orbit: the header art until we have consented photos. */
function RingArt() {
  const size = 180;
  const pts = ringPositions(6, 62);
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${size} ${size}`} className="h-[72%] w-auto">
      <circle
        cx={90}
        cy={90}
        r={62}
        fill="none"
        stroke="var(--ink-muted)"
        strokeOpacity={0.35}
        strokeWidth={1.5}
        strokeDasharray="1 7"
        strokeLinecap="round"
      />
      <circle cx={90} cy={90} r={30} fill="var(--surface)" opacity={0.85} />
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={90 + p.x}
          cy={90 + p.y}
          r={17}
          fill={i === 0 ? 'var(--coral)' : art[i]}
          stroke="var(--surface)"
          strokeWidth={4}
        />
      ))}
    </svg>
  );
}

/** Tall rounded card: photo or mesh header, date chip, place, one primary action. */
export function EventCard({
  title,
  dateLabel,
  place,
  meta,
  action,
  photo,
  className,
}: EventCardProps) {
  return (
    <article className={cn('overflow-hidden rounded-lg bg-surface shadow-soft', className)}>
      <div className="relative flex aspect-[4/3] items-center justify-center bg-mesh">
        {photo ? (
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(max-width: 480px) 100vw, 480px"
            className="object-cover"
          />
        ) : (
          <RingArt />
        )}
        <span className="absolute top-4 left-4 inline-flex min-h-8 items-center rounded-pill bg-surface px-3 text-caption font-semibold text-ink shadow-soft">
          {dateLabel}
        </span>
      </div>
      <div className="p-5">
        <h3 className="text-title font-bold text-ink">{title}</h3>
        <p className="mt-1 text-body text-ink-muted">{place}</p>
        {meta ? <p className="mt-3 text-caption font-semibold text-ink">{meta}</p> : null}
        <Link href={action.href} className={cn(buttonVariants({ fullWidth: true }), 'mt-5 w-full')}>
          {action.label}
        </Link>
      </div>
    </article>
  );
}
