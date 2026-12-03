import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/circles/avatar';
import { ChipGroup } from '@/components/circles/chip';
import { CircleMark, CircleRing } from '@/components/circles/circle-ring';
import { EventCard, formatEventDate } from '@/components/circles/event-card';
import { demoMembers } from './demo-data';
import { RingReplay, StepFlowDemo } from './demos';
import { Screens } from './screens';

export const metadata: Metadata = { title: 'Design system', robots: { index: false } };

const swatches = [
  'bg',
  'surface',
  'surface-2',
  'ink',
  'ink-muted',
  'line',
  'coral',
  'cta',
  'peach',
  'blush',
  'sky',
  'lilac',
  'ok',
  'warn',
  'bad',
] as const;

const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lead font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}

async function Gallery({ theme }: { theme: 'light' | 'dark' }) {
  const t = await getTranslations('design');
  const six = demoMembers.slice(0, 6);

  return (
    <div data-theme={theme} className="min-w-0 rounded-lg bg-bg p-5 text-ink sm:p-8">
      <p className="mb-6 inline-flex min-h-8 items-center rounded-pill border border-line bg-surface px-3 text-caption font-semibold">
        {theme === 'light' ? t('light') : t('dark')}
      </p>

      <div className="mx-auto max-w-[480px] space-y-10">
        <Section title={t('colours')}>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {swatches.map((s) => (
              <li key={s} className="space-y-1">
                <span
                  className="block h-12 rounded-sm border border-line"
                  style={{ background: `var(--${s})` }}
                />
                <span className="block text-caption text-ink-muted">--{s}</span>
              </li>
            ))}
          </ul>
          <div className="h-24 rounded-md bg-mesh" aria-label="--mesh" role="img" />
        </Section>

        <Section title={t('type')}>
          <p className="text-display font-bold">
            {t('typeDisplay')}{' '}
            <span className="font-serif font-normal italic">{t('typeAccent')}</span>
          </p>
          <p className="text-title font-bold">{t('typeTitle')}</p>
          <p className="text-lead font-medium">{t('typeLead')}</p>
          <p className="text-body">{t('typeBody')}</p>
          <p className="text-caption text-ink-muted">{t('typeCaption')}</p>
        </Section>

        <Section title={t('buttons')}>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button>{t('primary')}</Button>
            <Button variant="secondary">{t('secondary')}</Button>
            <Button variant="ghost">{t('ghost')}</Button>
            <Button disabled>{t('disabled')}</Button>
          </div>
        </Section>

        <Section title={t('chips')}>
          <ChipGroup
            name={`${theme}-evenings`}
            legend={t('evenings')}
            hint={t('eveningsHint')}
            options={days.map((d) => ({ value: d, label: t(`days.${d}`) }))}
            defaultValue={['tue', 'thu']}
          />
          <ChipGroup
            name={`${theme}-language`}
            legend={t('languages')}
            multiple={false}
            options={(['en', 'ml', 'either'] as const).map((l) => ({
              value: l,
              label: t(`langs.${l}`),
            }))}
            defaultValue={['ml']}
          />
          <ChipGroup
            name={`${theme}-evenings-error`}
            legend={t('evenings')}
            options={days.slice(0, 4).map((d) => ({ value: d, label: t(`days.${d}`) }))}
            error={t('chipsError')}
          />
        </Section>

        <Section title={t('avatars')}>
          <div className="flex items-end gap-4">
            {([24, 32, 48, 72] as const).map((size, i) => (
              <Avatar key={size} id={demoMembers[i]!.id} name={demoMembers[i]!.name} size={size} />
            ))}
          </div>
          <ul className="flex gap-4 overflow-x-auto pb-1">
            {six.map((m, i) => (
              <li key={m.id} className="flex w-14 shrink-0 flex-col items-center gap-1">
                <Avatar
                  id={m.id}
                  name={m.name}
                  size={48}
                  statusLabel={i < 4 ? t('present') : undefined}
                  decorative
                />
                <span className="text-caption">{m.name}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={t('rings')}>
          <div className="flex items-center gap-3">
            <CircleMark size={40} />
            <span className="font-serif text-title italic">Circles</span>
          </div>
          <RingReplay />
          <div className="flex flex-wrap items-center justify-center gap-6">
            <CircleRing
              members={demoMembers.slice(0, 3)}
              size={140}
              avatarSize={32}
              label={t('ringLabel', { names: 'Anu, Basil, Devika' })}
            />
            <CircleRing
              members={demoMembers}
              size={180}
              avatarSize={32}
              highlightId="demo-5"
              label={t('ringLabel', { names: demoMembers.map((m) => m.name).join(', ') })}
            />
          </div>
        </Section>

        <Section title={t('stepFlow')}>
          <p className="text-caption text-ink-muted">{t('stepFlowHint')}</p>
          <StepFlowDemo />
        </Section>

        <Section title={t('eventCard')}>
          <div className="rounded-lg bg-mesh p-5">
            <EventCard
              title={t('eventTitle')}
              dateLabel={formatEventDate('2027-03-06T13:30:00Z')}
              place={t('eventPlace')}
              action={{ label: t('eventAction'), href: '#' }}
            />
          </div>
        </Section>
      </div>
    </div>
  );
}

export default async function DesignPage() {
  const t = await getTranslations('design');
  return (
    <main className="mx-auto max-w-[1180px] space-y-8 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <span className="inline-flex items-center gap-2">
          <CircleMark size={32} />
          <span className="font-serif text-title italic">Circles</span>
        </span>
        <h1 className="text-display font-bold">{t('title')}</h1>
        <p className="text-body text-ink-muted">{t('intro')}</p>
      </header>
      <Screens />
      <h2 className="pt-6 text-title font-bold">{t('components')}</h2>
      <div className="grid gap-6 lg:grid-cols-2">
        <Gallery theme="light" />
        <Gallery theme="dark" />
      </div>
    </main>
  );
}
