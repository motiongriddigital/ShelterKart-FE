import type { ReactNode } from 'react';

type Props = {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  /** Small text at the end of the label row, such as a character count. */
  aside?: ReactNode;
  children: ReactNode;
};

/** A label, its control, a hint and an error, wired together for screen readers. */
export function ProfileField({ id, label, required, hint, error, aside, children }: Props) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-base font-semibold text-slate-900">
          {label}
          {required && (
            <span className="ms-1 text-rose-700" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-base text-rose-700">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-base text-slate-600">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
