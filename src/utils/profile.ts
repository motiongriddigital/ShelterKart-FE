import type { SessionUser } from '@/types/auth';

/** The editable fields as the form holds them: text only, `''` for "not set". */
export type ProfileForm = { displayName: string; country: string; language: string; phone: string };

export const toForm = (u: SessionUser, fallbackLanguage: string): ProfileForm => ({
  displayName: u.displayName ?? '',
  country: u.country ?? '',
  language: u.language ?? fallbackLanguage,
  phone: u.phone ?? '',
});

/** "Oct 2024" in the reader's language. */
export const memberSince = (iso: string, locale: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString(locale, { month: 'short', year: 'numeric' });
};

/** Up to two capitals for the round avatar: from the name, else the e-mail. */
export const initials = (name: string | null, email: string) => {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  const letters = words.length ? words.slice(0, 2).map((w) => w[0]) : [email[0] ?? '?'];
  return letters.join('').toUpperCase();
};

/** The country's name in the reader's language, or its code when the platform does not know it. */
export const countryName = (iso: string, locale: string) => {
  try {
    return new Intl.DisplayNames(locale, { type: 'region' }).of(iso) ?? iso;
  } catch {
    return iso;
  }
};

export const flagEmoji = (iso: string) =>
  iso.length === 2
    ? String.fromCodePoint(...[...iso.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)))
    : '';
