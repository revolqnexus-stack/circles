import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

export type EventCardProps = {
  title: string;
  /** Already formatted for Asia/Kolkata, e.g. from formatEventDate(). */
  dateLabel: string;
  place: string;
  action: { label: string; href: string };
  /** Only consented or licensed photos. Without one, the card uses the mesh header. */
  photo?: { src: string; alt: string };
  className?: string;
};

/** Format an event start for display in IST (stored in UTC, DESIGN/spec §0). */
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

/** Tall rounded card: photo or mesh header, date chip, place, one primary action. */
export function EventCard({ title, dateLabel, place, action, photo, className }: EventCardProps) {
  return (
    <article className={cn('overflow-hidden rounded-lg bg-surface shadow-soft', className)}>
      <div className="relative aspect-[4/3] bg-mesh">
        {photo ? (
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(max-width: 480px) 100vw, 480px"
            className="object-cover"
          />
        ) : null}
        <span className="absolute top-4 left-4 inline-flex min-h-8 items-center rounded-pill bg-surface px-3 text-caption font-semibold text-ink shadow-soft">
          {dateLabel}
        </span>
      </div>
      <div className="p-5">
        <h3 className="text-title font-bold text-ink">{title}</h3>
        <p className="mt-1 text-body text-ink-muted">{place}</p>
        <Link href={action.href} className={cn(buttonVariants({ fullWidth: true }), 'mt-5 w-full')}>
          {action.label}
        </Link>
      </div>
    </article>
  );
}
