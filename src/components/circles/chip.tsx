import { useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Pill toggle backed by a native checkbox or radio, so it works in plain HTML forms,
 * with the keyboard and with screen readers, and needs no client JavaScript.
 * Selected = ink background; unselected = surface with line (DESIGN.md §7).
 */
export type ChipProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> & {
  label: string;
  type?: 'checkbox' | 'radio';
};

export function Chip({ label, type = 'checkbox', className, ...input }: ChipProps) {
  return (
    <label
      className={cn(
        'inline-flex min-h-11 cursor-pointer items-center rounded-pill border border-line bg-surface px-4 text-caption font-medium text-ink transition-[transform,background-color,color] duration-150 select-none active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100',
        'has-checked:border-ink has-checked:bg-ink has-checked:text-bg',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
        'has-disabled:cursor-not-allowed has-disabled:opacity-60',
        className,
      )}
    >
      <input type={type} className="sr-only" {...input} />
      {label}
    </label>
  );
}

export type ChipOption = { value: string; label: string };

export type ChipGroupProps = {
  name: string;
  legend: string;
  options: ChipOption[];
  /** multiple = checkboxes (evenings, languages); single = radios */
  multiple?: boolean;
  defaultValue?: string[];
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
};

export function ChipGroup({
  name,
  legend,
  options,
  multiple = true,
  defaultValue = [],
  hint,
  error,
  required,
  className,
}: ChipGroupProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <fieldset
      className={cn('min-w-0', className)}
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
    >
      <legend className="text-body font-semibold text-ink">{legend}</legend>
      {hint ? (
        <p id={hintId} className="mt-1 text-caption text-ink-muted">
          {hint}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip
            key={o.value}
            type={multiple ? 'checkbox' : 'radio'}
            name={name}
            value={o.value}
            label={o.label}
            defaultChecked={defaultValue.includes(o.value)}
            required={!multiple && required}
          />
        ))}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-caption font-medium text-bad-text">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
