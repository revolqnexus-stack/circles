import Link from 'next/link';
import { useId, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

export type StepFlowProps = {
  /** 1-based */
  step: number;
  total: number;
  title: string;
  description?: string;
  /** Back as a link (server-rendered flows) ... */
  backHref?: string;
  /** ... or as a callback (client-side flows). Hidden on step 1 when neither is given. */
  onBack?: () => void;
  /** Sticky bottom action, usually one primary Button. */
  cta: ReactNode;
  children: ReactNode;
  className?: string;
};

/** One question per screen: progress dots + back arrow on top, big title, sticky bottom CTA. */
export function StepFlow({
  step,
  total,
  title,
  description,
  backHref,
  onBack,
  cta,
  children,
  className,
}: StepFlowProps) {
  const t = useTranslations('components.stepFlow');
  const titleId = useId();
  const backClass =
    'inline-flex size-11 items-center justify-center rounded-pill text-ink hover:bg-surface-2';
  const arrow = (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path
        d="M12.5 4.5 7 10l5.5 5.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  return (
    <section className={cn('flex min-h-full flex-col bg-bg', className)} aria-labelledby={titleId}>
      <header className="flex items-center gap-2 px-5 pt-4">
        {onBack ? (
          <button type="button" onClick={onBack} className={backClass} aria-label={t('back')}>
            {arrow}
          </button>
        ) : backHref ? (
          <Link href={backHref} className={backClass} aria-label={t('back')}>
            {arrow}
          </Link>
        ) : (
          <span className="size-11" aria-hidden="true" />
        )}
        <div className="flex flex-1 justify-center">
          <ol className="flex items-center gap-1.5" aria-label={t('progress', { step, total })}>
            {Array.from({ length: total }, (_, i) => (
              <li
                key={i}
                aria-hidden="true"
                className={cn(
                  'h-2 rounded-pill transition-[width,background-color] duration-200 motion-reduce:transition-none',
                  i + 1 === step ? 'w-6 bg-ink' : i + 1 < step ? 'w-2 bg-ink' : 'w-2 bg-line',
                )}
              />
            ))}
          </ol>
        </div>
        <span className="size-11" aria-hidden="true" />
      </header>

      <div className="flex-1 px-5 pt-6 pb-8">
        <h2 id={titleId} className="text-title font-bold text-ink">
          {title}
        </h2>
        {description ? <p className="mt-2 text-body text-ink-muted">{description}</p> : null}
        <div className="mt-6">{children}</div>
      </div>

      <div className="sticky bottom-0 border-t border-line bg-bg px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {cta}
      </div>
    </section>
  );
}
