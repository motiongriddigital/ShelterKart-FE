'use client';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ACCOUNT_ERRORS, ACCOUNT_PATH } from '@/constants/account';
import { signInPath } from '@/constants/auth';
import { useLanguageSwitch } from '@/hooks/useLanguageSwitch';
import { useT } from '@/hooks/useT';
import { isLang } from '@/i18n';
import { signOut } from '@/services/auth';
import { getMe, updateMe } from '@/services/account';
import type { ProfileUpdate, SessionUser } from '@/types/auth';
import { failureMessage, isAuthRequired } from '@/utils/apiErrors';
import { toForm, type ProfileForm } from '@/utils/profile';
import { isProfilePhone, stripPhone } from '@/utils/validators';
import { NAME_MAX } from '@/constants/account';

type Errors = Partial<Record<keyof ProfileForm | 'consent', string>>;
const EMPTY: ProfileForm = { displayName: '', country: '', language: '', phone: '' };

/**
 * The profile page's logic: loads the signed-in user, holds the edits, checks them before any call, saves only what
 * changed, and signs out. A signed-out visitor is sent to sign-in and returns here.
 */
export function useProfile() {
  const t = useT();
  const router = useRouter();
  const { lang, setLanguage } = useLanguageSwitch();
  const [user, setUser] = useState<SessionUser>();
  const [form, setForm] = useState<ProfileForm>(EMPTY);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [formError, setFormError] = useState<string>();
  const [justSaved, setJustSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const { user: me } = await getMe();
      setUser(me);
      setForm(toForm(me, lang));
      setStatus('ready');
    } catch (err) {
      if (isAuthRequired(err)) return router.replace(signInPath(ACCOUNT_PATH));
      setStatus('failed');
    }
  }, [lang, router]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- loads once, when the page opens
  }, []);

  const saved = useMemo(() => (user ? toForm(user, lang) : EMPTY), [user, lang]);
  const changed = useMemo(
    () => (Object.keys(form) as (keyof ProfileForm)[]).filter((k) => form[k] !== saved[k]),
    [form, saved],
  );
  const phoneChanged = changed.includes('phone') && stripPhone(form.phone) !== '';

  const set = useCallback((key: keyof ProfileForm, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setFormError(undefined);
    setJustSaved(false);
  }, []);

  const setPhoneConsent = useCallback((v: boolean) => {
    setConsent(v);
    setErrors((e) => ({ ...e, consent: undefined }));
  }, []);

  const cancel = useCallback(() => {
    setForm(saved);
    setConsent(false);
    setErrors({});
    setFormError(undefined);
  }, [saved]);

  const save = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const next: Errors = {};
      const name = form.displayName.trim();
      if (!name || name.length > NAME_MAX) next.displayName = t(ACCOUNT_ERRORS.name);
      if (!form.country) next.country = t(ACCOUNT_ERRORS.country);
      if (!form.language) next.language = t(ACCOUNT_ERRORS.language);
      if (form.phone.trim() && !isProfilePhone(form.phone)) next.phone = t(ACCOUNT_ERRORS.phone);
      if (phoneChanged && !next.phone && !consent) next.consent = t(ACCOUNT_ERRORS.consent);
      setErrors(next);
      if (Object.keys(next).length) return;

      // Only what changed goes up. A phone number travels with the reader's consent to be contacted on it.
      const patch: ProfileUpdate = {};
      if (changed.includes('displayName')) patch.displayName = name;
      if (changed.includes('country')) patch.country = form.country;
      if (changed.includes('language')) patch.language = form.language;
      if (changed.includes('phone')) {
        patch.phone = stripPhone(form.phone) || null;
        if (phoneChanged) patch.whatsappConsent = true;
      }

      setBusy(true);
      setFormError(undefined);
      try {
        const { user: me } = await updateMe(patch);
        setUser(me);
        setForm(toForm(me, lang));
        setConsent(false);
        setJustSaved(true);
        if (changed.includes('language') && isLang(me.language)) setLanguage(me.language);
      } catch (err) {
        if (isAuthRequired(err)) return router.replace(signInPath(ACCOUNT_PATH));
        setFormError(failureMessage(err, t));
      } finally {
        setBusy(false);
      }
    },
    [form, changed, phoneChanged, consent, lang, setLanguage, router, t],
  );

  const leave = useCallback(async () => {
    setSigningOut(true);
    try {
      await signOut();
      router.push('/');
      router.refresh();
    } catch (err) {
      setFormError(failureMessage(err, t));
      setSigningOut(false);
    }
  }, [router, t]);

  return {
    user,
    status,
    load,
    form,
    set,
    errors,
    consent,
    setPhoneConsent,
    phoneChanged,
    dirty: changed.length > 0,
    justSaved,
    formError,
    busy,
    save,
    cancel,
    signingOut,
    leave,
  };
}
