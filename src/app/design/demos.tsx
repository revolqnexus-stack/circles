'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { ChipGroup } from '@/components/circles/chip';
import { CircleRing } from '@/components/circles/circle-ring';
import { StepFlow } from '@/components/circles/step-flow';
import { demoMembers } from './demo-data';

const six = demoMembers.slice(0, 6);
const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

export function RingReplay() {
  const t = useTranslations('design');
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-col items-center gap-4">
      <CircleRing
        key={run}
        members={six}
        animate
        highlightId="demo-1"
        highlightTag={t('screens.you')}
        label={t('ringLabel', { names: six.map((m) => m.name).join(', ') })}
        center={
          <span className="flex flex-col">
            <span className="text-caption text-ink-muted">{t('table')}</span>
            <span className="text-display font-bold text-ink">4</span>
          </span>
        }
      />
      <Button variant="secondary" size="sm" fullWidth={false} onClick={() => setRun((n) => n + 1)}>
        {t('replay')}
      </Button>
    </div>
  );
}

export function StepFlowDemo() {
  const t = useTranslations('design');
  const [step, setStep] = useState(1);
  const total = 3;
  const next = () => setStep((s) => (s < total ? s + 1 : 1));
  const back = step > 1 ? () => setStep((s) => s - 1) : undefined;

  const screens = {
    1: {
      title: t('stepEveningsTitle'),
      body: (
        <ChipGroup
          name="demo-step-evenings"
          legend={t('evenings')}
          hint={t('eveningsHint')}
          options={days.map((d) => ({ value: d, label: t(`days.${d}`) }))}
          defaultValue={['tue']}
        />
      ),
    },
    2: {
      title: t('stepMeetTitle'),
      description: t('stepMeetDescription'),
      body: (
        <ChipGroup
          name="demo-step-temperament"
          legend={t('stepMeetTitle')}
          multiple={false}
          options={[
            { value: '1', label: t('quieter') },
            { value: '3', label: t('middle') },
            { value: '5', label: t('outgoing') },
          ]}
          defaultValue={['3']}
        />
      ),
    },
    3: {
      title: t('stepConsentTitle'),
      body: (
        <div className="space-y-3">
          {[t('stepConsent1'), t('stepConsent2')].map((text) => (
            <label
              key={text}
              className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-line bg-surface p-4 text-body text-ink"
            >
              <input type="checkbox" className="mt-1 size-5 accent-[var(--cta)]" />
              <span>{text}</span>
            </label>
          ))}
        </div>
      ),
    },
  } as const;

  const screen = screens[step as 1 | 2 | 3];

  return (
    <div className="h-[560px] overflow-auto rounded-lg border border-line">
      <StepFlow
        step={step}
        total={total}
        title={screen.title}
        description={'description' in screen ? screen.description : undefined}
        onBack={back}
        cta={<Button onClick={next}>{step < total ? t('next') : t('finish')}</Button>}
      >
        {screen.body}
      </StepFlow>
    </div>
  );
}
