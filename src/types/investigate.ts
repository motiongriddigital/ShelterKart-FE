/** The card a buyer is asked to choose from: a project found elsewhere, or one of several companies of one name. */
export type ChoiceCard = {
  id: string;
  kind: 'project' | 'developer';
  name: string;
  developer: string;
  city: string;
  state: string;
  country: string;
  countryName: string;
  registrationId: string;
  projects: number | null;
  source: { label: string; url: string };
  confidence: 'high' | 'medium' | 'low';
  reason: string;
};

export type NotFound = {
  country: { iso: string; name: string } | null;
  query: string;
  location: string;
  reason: 'other_country' | 'unverified' | 'wrong_name' | 'wrong_location' | 'not_a_developer';
  message: string;
  suggestions: ChoiceCard[];
};

export type Confirm = {
  kind: 'project' | 'developer';
  message: string;
  query: string;
  location: string;
  country: { iso: string; name: string };
  candidates: ChoiceCard[];
};

export type InvestigateRequest = {
  query: string;
  country: string;
  location?: string;
  market?: string;
  searchFor?: 'project' | 'developer';
};

/** What starting a search answers: a reference to poll, or at once a choice to make. */
export type InvestigateStart = {
  ok: boolean;
  ref: string;
  state?: 'needs_confirmation' | 'not_found_in_country';
  confirm?: Confirm;
  notFound?: NotFound;
  confirmedFrom?: string;
};

export type InvestigateReport = {
  ok: boolean;
  ready: boolean;
  ref?: string;
  state?: 'working' | 'unavailable' | 'not_found_in_country' | 'needs_confirmation';
  notFound?: NotFound;
  confirm?: Confirm;
  message?: string;
  error?: string;
};
