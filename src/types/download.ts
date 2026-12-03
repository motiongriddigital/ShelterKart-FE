/** A PDF a reader asked for: where it is, and the name it is saved under. */
export type PdfFile = { href: string; filename: string };

/** What the details dialog holds before a PDF is released. */
export type DownloadValues = {
  name: string;
  email: string;
  phone: string;
  whatsappConsent: boolean;
  acceptedTerms: boolean;
};

/** What is kept once the dialog is filled in. */
export type DownloadDetails = Omit<DownloadValues, 'acceptedTerms'>;

/** One message per field that is not valid yet; a field that is fine is absent. */
export type DownloadErrors = Partial<Record<keyof DownloadValues, string>>;
