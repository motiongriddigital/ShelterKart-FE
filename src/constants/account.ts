export const ACCOUNT_PATH = '/account';
export const PURCHASES_PATH = '/account/purchases';
export const NAME_MAX = 80;

// The account page. English text is also the i18n key.
export const ACCOUNT_COPY = {
  title: 'Account Settings',
  sub: 'Manage your personal information and regional preferences.',
  signOut: 'Sign Out',
  signingOut: 'Signing out…',
  memberSince: 'Member since {date}',
  verified: 'Verified Account',
  nav: { label: 'Account sections', purchases: 'My purchases' },
  email: {
    title: 'Primary Account Information',
    sub: 'The address you sign in with.',
    label: 'Email address',
    note: 'Your e-mail is your sign-in. Contact support if you need to update it.',
  },
  personal: {
    title: 'Personal & Regional Settings',
    sub: 'Update how your name appears and set your regional preferences.',
    name: { label: 'Full name', hint: 'This name appears on your reports and e-mails.' },
    country: {
      label: 'Country / Region',
      placeholder: 'Choose your country',
      hint: 'Sets the default price and the records we show first.',
    },
    language: { label: 'Preferred language', hint: 'Used for the site and e-mails from us.' },
    phone: {
      label: 'Contact phone number',
      placeholder: '+91 98765 43210',
      hint: 'Used for urgent alerts about a report you ordered. Leave it empty if you prefer not to share one.',
      consent: 'You may contact me on WhatsApp at this number.',
    },
    saved: 'All changes saved',
    unsaved: 'You have unsaved changes',
    cancel: 'Cancel',
    save: 'Save Changes',
    saving: 'Saving…',
  },
  help: {
    title: 'Need Help?',
    text: 'Questions about your account or a report?',
    link: 'Contact ShelterKart Support',
    href: '/contact',
  },
} as const;

export const ACCOUNT_ERRORS = {
  name: 'Enter your name.',
  country: 'Choose your country.',
  language: 'Choose a language.',
  phone: 'Enter 7 to 15 digits, with an optional + at the start.',
  consent: 'Tick the box to let us use this number.',
};

// "My purchases": the reports the reader opened or bought.
export const PURCHASES_COPY = {
  title: 'My purchases',
  sub: 'The reports you opened or bought, newest first.',
  back: 'Back to account',
  open: 'Open report',
  paid: 'Purchased',
  free: 'Preview',
  purchasedOn: 'Bought on {date}',
  openedOn: 'Opened on {date}',
  untitled: 'Property report',
  loading: 'Loading your purchases',
  empty: {
    title: 'No reports yet',
    text: 'Reports you open or buy will be listed here. Search for a property to get started.',
    label: 'Drawing of a magnifying glass over an empty list',
    action: 'Search for a property',
  },
} as const;
