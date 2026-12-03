'use client';
import { Mail, Phone, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { TermsCheckbox } from '@/components/ui/TermsCheckbox';
import { DOWNLOAD_COPY } from '@/constants/download';
import { useDownloadForm } from '@/hooks/useDownloadForm';
import { useT } from '@/hooks/useT';
import { AuthField } from '@/app/(site)/login/components/AuthField';

/** Asked before a signed-out reader downloads a PDF: name, e-mail, phone and the terms; then an e-mail code. */
export function DownloadDetailsModal() {
  const t = useT();
  const { values, set, submit, error } = useDownloadForm();
  return (
    <Modal
      id="downloadModal"
      title={t(DOWNLOAD_COPY.title)}
      titleClassName="ps-8 text-center text-2xl"
    >
      <form noValidate onSubmit={submit} className="mt-2 space-y-4">
        <AuthField
          id="download-name"
          label={t(DOWNLOAD_COPY.name.label)}
          placeholder={t(DOWNLOAD_COPY.name.placeholder)}
          icon={<User className="size-5" aria-hidden="true" />}
          autoComplete="name"
          maxLength={80}
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          error={error('name')}
        />
        <AuthField
          id="download-email"
          type="email"
          label={t(DOWNLOAD_COPY.email.label)}
          placeholder={DOWNLOAD_COPY.email.placeholder}
          icon={<Mail className="size-5" aria-hidden="true" />}
          autoComplete="email"
          inputMode="email"
          value={values.email}
          onChange={(e) => set('email', e.target.value)}
          error={error('email')}
        />
        <AuthField
          id="download-phone"
          type="tel"
          label={t(DOWNLOAD_COPY.phone.label)}
          placeholder={DOWNLOAD_COPY.phone.placeholder}
          icon={<Phone className="size-5" aria-hidden="true" />}
          autoComplete="tel"
          inputMode="tel"
          value={values.phone}
          onChange={(e) => set('phone', e.target.value)}
          error={error('phone')}
        />
        <div>
          <label className="flex cursor-pointer items-start gap-3 text-base text-slate-800">
            <input
              type="checkbox"
              checked={values.whatsappConsent}
              onChange={(e) => set('whatsappConsent', e.target.checked)}
              aria-invalid={error('whatsappConsent') ? true : undefined}
              aria-describedby={error('whatsappConsent') ? 'download-consent-error' : undefined}
              className="mt-0.5 size-6 shrink-0 cursor-pointer accent-gold"
            />
            {t(DOWNLOAD_COPY.consent)}
          </label>
          {error('whatsappConsent') && (
            <p id="download-consent-error" role="alert" className="mt-1.5 text-base text-rose-700">
              {error('whatsappConsent')}
            </p>
          )}
        </div>
        <TermsCheckbox
          id="download-terms"
          checked={values.acceptedTerms}
          onChange={(checked) => set('acceptedTerms', checked)}
          error={error('acceptedTerms')}
        />
        <Button type="submit" variant="gold" size="lg" className="w-full text-base">
          {t(DOWNLOAD_COPY.submit)}
        </Button>
        <p className="text-center text-base text-slate-700">{t(DOWNLOAD_COPY.note)}</p>
      </form>
    </Modal>
  );
}
