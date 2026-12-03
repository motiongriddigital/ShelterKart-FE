'use client';
import { useCallback, useState, type FormEvent } from 'react';
import { DOWNLOAD_ERRORS } from '@/constants/download';
import { useT } from '@/hooks/useT';
import { useDownloadStore } from '@/store/download';
import { useModalStore } from '@/store/modal';
import type { DownloadErrors, DownloadValues } from '@/types/download';
import { isEmail, isProfilePhone, stripPhone } from '@/utils/validators';

const EMPTY: DownloadValues = {
  name: '',
  email: '',
  phone: '',
  whatsappConsent: false,
  acceptedTerms: false,
};

function validate(v: DownloadValues): DownloadErrors {
  const errors: DownloadErrors = {};
  if (!v.name.trim()) errors.name = DOWNLOAD_ERRORS.name;
  if (!isEmail(v.email.trim())) errors.email = DOWNLOAD_ERRORS.email;
  if (!isProfilePhone(v.phone)) errors.phone = DOWNLOAD_ERRORS.phone;
  else if (!v.whatsappConsent) errors.whatsappConsent = DOWNLOAD_ERRORS.whatsappConsent;
  if (!v.acceptedTerms) errors.acceptedTerms = DOWNLOAD_ERRORS.acceptedTerms;
  return errors;
}

/**
 * The details dialog's form: its values and checks. `submit` checks the form, keeps the details in this browser
 * (state), closes the dialog and starts the PDF that was waiting.
 */
export function useDownloadForm() {
  const t = useT();
  const close = useModalStore((s) => s.close);
  const save = useDownloadStore((s) => s.save);
  const [values, setValues] = useState<DownloadValues>(EMPTY);
  const [errors, setErrors] = useState<DownloadErrors>({});

  const set = useCallback(<K extends keyof DownloadValues>(key: K, value: DownloadValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined })); // a field's message goes away as soon as it is edited
  }, []);

  const submit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const found = validate(values);
      setErrors(found);
      if (Object.keys(found).length) return;

      const waiting = save({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: stripPhone(values.phone),
        whatsappConsent: values.whatsappConsent,
      });
      close();
      waiting?.proceed(waiting.file);
    },
    [values, save, close],
  );

  const error = (key: keyof DownloadValues) => (errors[key] ? t(errors[key]) : undefined);

  return { values, set, submit, error };
}
