export type SessionUser = {
  id: string;
  email: string;
  displayName: string | null;
  country: string | null;
  language: string | null;
  phone: string | null;
  emailVerified?: boolean;
  createdAt: string;
};

/** What asking for a sign-in code sends. `termsAccepted` follows the terms box on the sign-in page; there is no password. */
export type RequestCodeInput = {
  email: string;
  termsAccepted?: boolean;
  language?: string;
};

/** Who is signed in. The server never answers 401 to this call. */
export type AuthSession = { ok: boolean; authenticated: boolean };

export type RequestCodeResult = {
  ok: boolean;
  cooldownSeconds: number;
  codeLength: number;
  /** Only when the server runs with ACCOUNTS_DEV_ECHO outside production. */
  devCode?: string;
};

export type VerifyCodeResult = { ok: boolean; isNewUser: boolean; user: SessionUser };

/** `whatsappConsent` must be true whenever a phone number is sent. */
export type ProfileUpdate = Partial<
  Pick<SessionUser, 'displayName' | 'country' | 'language' | 'phone'>
> & { whatsappConsent?: boolean };

export type MyReport = {
  ref: string;
  projectName: string | null;
  market: string | null;
  paid: boolean;
  purchasedAt: string | null;
  amount: number | null;
  currency: string | null;
  firstOpenedAt: string;
  lastOpenedAt: string;
};
