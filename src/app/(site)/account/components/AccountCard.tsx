import type { ReactNode } from 'react';

type Props = { title: string; sub: string; badge?: ReactNode; children: ReactNode };

/** A bordered panel with a heading row (title, sentence, optional badge) and a body. */
export function AccountCard({ title, sub, badge, children }: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 border-t-2 border-t-gold bg-white shadow-lg">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 md:px-8">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-base text-slate-700">{sub}</p>
        </div>
        {badge}
      </header>
      {children}
    </section>
  );
}
