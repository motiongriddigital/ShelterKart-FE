import Link from 'next/link';
import { NoResultsDoodle } from '@/components/illustrations/doodles/NoResultsDoodle';
import { buttonVariants } from '@/components/ui/Button';
import { PURCHASES_COPY } from '@/constants/account';
import { useT } from '@/hooks/useT';

/** Shown when the reader has no reports yet: a drawing, a sentence, and the way to search. */
export function PurchasesEmpty() {
  const t = useT();
  const { empty } = PURCHASES_COPY;
  return (
    <section className="mx-auto max-w-xl px-4 py-12 text-center">
      <NoResultsDoodle label={t(empty.label)} className="mx-auto w-48 md:w-60" />
      <h2 className="mt-6 text-3xl font-semibold text-slate-900">{t(empty.title)}</h2>
      <p className="mt-3 text-lg text-slate-700">{t(empty.text)}</p>
      <Link href="/#search" className={`${buttonVariants({ variant: 'gold', size: 'lg' })} mt-8`}>
        {t(empty.action)}
      </Link>
    </section>
  );
}
