import Image from 'next/image';
import { cn } from '@/lib/utils';
import { initialsFor, pastelFor, type Pastel } from './avatar-utils';

export type AvatarSize = 24 | 32 | 48 | 72;

/** A photo may only be shown when the member consented. The literal `true` makes that explicit. */
export type ConsentedPhoto = { src: string; consented: true };

export type AvatarProps = {
  id: string;
  name: string;
  size?: AvatarSize;
  photo?: ConsentedPhoto;
  /** Shows a small dot, e.g. checked in / present. Pass the label for screen readers. */
  statusLabel?: string;
  highlight?: boolean;
  /** Surface-coloured border so avatars stand out when clustered or on a gradient. */
  bordered?: boolean;
  /** Hide from screen readers when a parent already names the person. */
  decorative?: boolean;
  className?: string;
};

const pastelClass: Record<Pastel, string> = {
  peach: 'bg-peach',
  blush: 'bg-blush',
  sky: 'bg-sky',
  lilac: 'bg-lilac',
};

const textSize: Record<AvatarSize, string> = {
  24: 'text-[10px]',
  32: 'text-xs',
  48: 'text-lead',
  72: 'text-title',
};

export function Avatar({
  id,
  name,
  size = 48,
  photo,
  statusLabel,
  highlight = false,
  bordered = false,
  decorative = false,
  className,
}: AvatarProps) {
  const dot = Math.max(8, Math.round(size / 4));

  return (
    <span
      className={cn('relative inline-flex shrink-0', className)}
      style={{ width: size, height: size }}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : statusLabel ? `${name}, ${statusLabel}` : name}
      aria-hidden={decorative || undefined}
    >
      <span
        className={cn(
          'flex size-full items-center justify-center overflow-hidden rounded-pill font-bold text-ink select-none',
          pastelClass[pastelFor(id)],
          textSize[size],
          bordered && 'ring-[3px] ring-surface',
          highlight &&
            (bordered ? 'ring-[3px] ring-coral' : 'ring-2 ring-coral ring-offset-2 ring-offset-bg'),
        )}
      >
        {photo?.consented ? (
          <Image
            src={photo.src}
            alt=""
            width={size}
            height={size}
            className="size-full object-cover"
          />
        ) : (
          <span aria-hidden="true">{initialsFor(name)}</span>
        )}
      </span>
      {statusLabel ? (
        <span
          className="absolute right-0 bottom-0 rounded-pill bg-ok ring-2 ring-bg"
          style={{ width: dot, height: dot }}
        />
      ) : null}
    </span>
  );
}
