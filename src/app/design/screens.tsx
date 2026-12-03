import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/circles/avatar';
import { CircleMark, CircleRing } from '@/components/circles/circle-ring';
import { EventCard, formatEventDate } from '@/components/circles/event-card';
import { demoMembers } from './demo-data';

const six = demoMembers.slice(0, 6);
const eventStart = '2027-03-06T13:30:00Z';

function PhoneFrame({ theme, children }: { theme: 'light' | 'dark'; children: ReactNode }) {
  return (
    <div
      data-theme={theme}
      className="relative h-[720px] w-[360px] shrink-0 overflow-hidden rounded-[44px] border-[6px] border-[#2a2638] bg-bg text-ink shadow-soft"
    >
      <div className="flex h-full flex-col overflow-y-auto">{children}</div>
    </div>
  );
}

function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2">
      <CircleMark size={28} />
      <span className="font-serif text-title italic">Circles</span>
    </span>
  );
}

async function WelcomeScreen() {
  const t = await getTranslations('design.screens');
  return (
    <>
      <div className="bg-hero px-5 pt-6 pb-2">
        <Wordmark />
        <div className="mt-6 flex justify-center">
          <CircleRing
            members={six}
            size={260}
            avatarSize={48}
            label={t('welcomeRingLabel')}
            center={
              <span className="px-4 text-caption font-semibold">{t('welcomeRingCenter')}</span>
            }
          />
        </div>
      </div>
      <div className="flex flex-1 flex-col px-5 pt-4 pb-6">
        <h2 className="text-display font-bold">
          {t('welcomeTitle')}
          <span className="block font-serif font-normal italic">{t('welcomeAccent')}</span>
        </h2>
        <p className="mt-3 text-body text-ink-muted">{t('welcomeLead')}</p>
        <div className="mt-auto space-y-3 pt-6">
          <Button className="sm:w-full">{t('welcomeCta')}</Button>
          <p className="text-center text-caption text-ink-muted">{t('welcomeNote')}</p>
        </div>
      </div>
    </>
  );
}

async function EventScreen() {
  const t = await getTranslations('design.screens');
  const d = await getTranslations('design');
  return (
    <div className="flex flex-1 flex-col bg-hero px-5 pt-6 pb-6">
      <div className="flex items-center justify-between">
        <Wordmark />
        <span className="rounded-pill border border-line bg-surface px-3 py-1 text-caption font-semibold">
          {t('eventCountdown')}
        </span>
      </div>
      <EventCard
        className="mt-6"
        title={d('eventTitle')}
        dateLabel={formatEventDate(eventStart)}
        place={d('eventPlace')}
        meta={t('eventMeta')}
        action={{ label: d('eventAction'), href: '#' }}
      />
      <ul className="mt-6 space-y-3">
        {[t('eventPoint1'), t('eventPoint2'), t('eventPoint3')].map((p, i) => (
          <li key={p} className="flex items-start gap-3 text-body">
            <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-pill bg-surface-2 text-caption font-bold">
              {i + 1}
            </span>
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function ConfirmationScreen() {
  const t = await getTranslations('design.screens');
  return (
    <div className="flex flex-1 flex-col">
      <div className="bg-hero px-5 pt-6 pb-4">
        <p className="text-caption font-semibold text-ink-muted">{t('confirmKicker')}</p>
        <h2 className="mt-1 text-title font-bold">{t('confirmTitle')}</h2>
        <div className="mt-6 flex justify-center">
          <CircleRing
            members={six}
            size={260}
            avatarSize={48}
            animate
            highlightId="demo-1"
            highlightTag={t('you')}
            label={t('confirmRingLabel')}
            center={
              <span className="flex flex-col leading-none">
                <span className="text-caption text-ink-muted">{t('table')}</span>
                <span className="mt-1 text-[44px] font-bold">4</span>
              </span>
            }
          />
        </div>
      </div>
      <div className="flex flex-1 flex-col px-5 pb-6">
        <div className="rounded-md bg-surface-2 p-4">
          <p className="text-body font-semibold">{formatEventDate(eventStart)}</p>
          <p className="text-caption text-ink-muted">{t('confirmPlace')}</p>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <div className="flex -space-x-2">
            {six.slice(1, 4).map((m) => (
              <Avatar key={m.id} id={m.id} name={m.name} size={32} bordered decorative />
            ))}
          </div>
          <p className="text-caption text-ink-muted">{t('confirmOthers')}</p>
        </div>
        <div className="mt-auto space-y-3 pt-6">
          <Button className="sm:w-full">{t('addToCalendar')}</Button>
          <Button variant="ghost" className="sm:w-full">
            {t('confirmSecondary')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export async function Screens() {
  const t = await getTranslations('design');
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-title font-bold">{t('screens.title')}</h2>
        <p className="mt-1 text-body text-ink-muted">{t('screens.intro')}</p>
      </div>
      {(['light', 'dark'] as const).map((theme) => (
        <div key={theme} className="space-y-3">
          <p className="text-caption font-semibold text-ink-muted">{t(theme)}</p>
          <div className="-mx-4 flex gap-6 overflow-x-auto px-4 pb-4">
            <PhoneFrame theme={theme}>
              <WelcomeScreen />
            </PhoneFrame>
            <PhoneFrame theme={theme}>
              <EventScreen />
            </PhoneFrame>
            <PhoneFrame theme={theme}>
              <ConfirmationScreen />
            </PhoneFrame>
          </div>
        </div>
      ))}
    </section>
  );
}
