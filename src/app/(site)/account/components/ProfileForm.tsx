'use client';
import { Phone } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';
import { ACCOUNT_COPY, NAME_MAX } from '@/constants/account';
import { PRICING_COUNTRIES } from '@/constants/pricingCountries';
import { useLang, useT } from '@/hooks/useT';
import type { useProfile } from '@/hooks/useProfile';
import { langInfo } from '@/i18n';
import { LANGUAGES } from '@/i18n/languages';
import { cn } from '@/utils/cn';
import { countryName, flagEmoji } from '@/utils/profile';
import { AccountCard } from './AccountCard';
import { ProfileField } from './ProfileField';

const CONTROL = 'h-12 text-base';
const INVALID = 'border-rose-600 focus-visible:border-rose-600';

type Props = { profile: ReturnType<typeof useProfile> };

/** The editable part of the profile: name, country, language and phone, with save and cancel. */
export function ProfileForm({ profile }: Props) {
  const t = useT();
  const locale = langInfo(useLang()).locale;
  const { form, set, errors, consent, setPhoneConsent, phoneChanged, dirty, busy } = profile;
  const copy = ACCOUNT_COPY.personal;

  // The countries a report can be sold in, named in the reader's language; a saved country outside the list stays.
  const countries = useMemo(() => {
    const codes = PRICING_COUNTRIES.map((c) => c.iso);
    if (form.country && !codes.includes(form.country)) codes.push(form.country);
    return codes
      .map((iso) => ({ iso, name: countryName(iso, locale) }))
      .sort((a, b) => a.name.localeCompare(b.name, locale));
  }, [form.country, locale]);

  const bound = (key: keyof typeof errors) => ({
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `${key}-error` : `${key}-hint`,
    className: cn(CONTROL, errors[key] && INVALID),
  });

  return (
    <form noValidate onSubmit={profile.save}>
      <AccountCard title={t(copy.title)} sub={t(copy.sub)}>
        <div className="space-y-6 px-5 py-6 md:px-8">
          <ProfileField
            id="displayName"
            label={t(copy.name.label)}
            required
            hint={t(copy.name.hint)}
            error={errors.displayName}
            aside={
              <span className="text-base text-slate-500" aria-hidden="true">
                {form.displayName.length} / {NAME_MAX}
              </span>
            }
          >
            <Input
              id="displayName"
              autoComplete="name"
              maxLength={NAME_MAX}
              value={form.displayName}
              onChange={(e) => set('displayName', e.target.value)}
              {...bound('displayName')}
            />
          </ProfileField>

          <div className="grid gap-6 md:grid-cols-2">
            <ProfileField
              id="country"
              label={t(copy.country.label)}
              required
              hint={t(copy.country.hint)}
              error={errors.country}
            >
              <Select
                id="country"
                autoComplete="country"
                value={form.country}
                onChange={(e) => set('country', e.target.value)}
                {...bound('country')}
              >
                <option value="">{t(copy.country.placeholder)}</option>
                {countries.map((c) => (
                  <option key={c.iso} value={c.iso}>
                    {flagEmoji(c.iso)} {c.name}
                  </option>
                ))}
              </Select>
            </ProfileField>

            <ProfileField
              id="language"
              label={t(copy.language.label)}
              required
              hint={t(copy.language.hint)}
              error={errors.language}
            >
              <Select
                id="language"
                value={form.language}
                onChange={(e) => set('language', e.target.value)}
                {...bound('language')}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native}
                  </option>
                ))}
              </Select>
            </ProfileField>
          </div>

          <ProfileField
            id="phone"
            label={t(copy.phone.label)}
            hint={t(copy.phone.hint)}
            error={errors.phone}
          >
            <div className="relative">
              <Phone
                className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-gold"
                aria-hidden="true"
              />
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder={copy.phone.placeholder}
                value={form.phone}
                onChange={(e) => set('phone', e.target.value)}
                {...bound('phone')}
                className={cn(CONTROL, 'ps-11', errors.phone && INVALID)}
              />
            </div>
          </ProfileField>

          {phoneChanged && (
            <div>
              <label className="flex cursor-pointer items-start gap-3 text-base text-slate-800">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setPhoneConsent(e.target.checked)}
                  aria-invalid={errors.consent ? true : undefined}
                  aria-describedby={errors.consent ? 'consent-error' : undefined}
                  className="mt-0.5 size-6 shrink-0 cursor-pointer accent-gold"
                />
                {t(copy.phone.consent)}
              </label>
              {errors.consent && (
                <p id="consent-error" role="alert" className="mt-1.5 text-base text-rose-700">
                  {errors.consent}
                </p>
              )}
            </div>
          )}

          {profile.formError && (
            <p
              role="alert"
              className="rounded-lg border border-rose-600 bg-rose-50 px-4 py-3 text-base text-rose-700"
            >
              {profile.formError}
            </p>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-5 py-4 md:px-8">
          <p role="status" className="text-base text-slate-600">
            {dirty ? t(copy.unsaved) : profile.justSaved ? t(copy.saved) : ''}
          </p>
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={!dirty || busy}
              onClick={profile.cancel}
              className="text-base"
            >
              {t(copy.cancel)}
            </Button>
            <Button
              type="submit"
              variant="gold"
              size="lg"
              disabled={!dirty || busy}
              className="text-base"
            >
              {busy ? t(copy.saving) : t(copy.save)}
            </Button>
          </div>
        </footer>
      </AccountCard>
    </form>
  );
}
