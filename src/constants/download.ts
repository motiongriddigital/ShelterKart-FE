// The "before you download" dialog. English text is also the i18n key, so each string goes through t().
export const DOWNLOAD_COPY = {
  title: 'Before you download',
  name: { label: 'Full name', placeholder: 'Your name' },
  email: { label: 'Email address', placeholder: 'you@example.com' },
  phone: { label: 'Phone number', placeholder: '+91 98765 43210' },
  consent: 'You may contact me on WhatsApp at this number.',
  submit: 'Download PDF',
  note: 'We never share your details. Nothing is sold.',
} as const;

export const DOWNLOAD_ERRORS = {
  name: 'Enter your name.',
  email: 'Enter a valid email address, such as you@example.com.',
  phone: 'Enter 7 to 15 digits, with an optional + at the start.',
  whatsappConsent: 'Tick the box to let us use this number.',
  acceptedTerms: 'Please accept the Terms and conditions to continue.',
} as const;
