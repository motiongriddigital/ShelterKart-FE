import type { InvestigateReport, InvestigateRequest, InvestigateStart } from '@/types/investigate';
import { http } from './http';

/** Starts a search. The selected country is part of the request: the server treats it as a rule, not a hint (docs/api/COUNTRY-DEVELOPER-SEARCH-CONTRACT.md in the back end). */
export const startInvestigation = (body: InvestigateRequest) =>
  http<InvestigateStart>('/api/investigate', { method: 'POST', body, timeoutMs: 30000 });

/** Where the search is: working, ready, not found in the country, or waiting for a choice. */
export const getInvestigation = (ref: string) =>
  http<InvestigateReport>(`/api/report/${encodeURIComponent(ref)}`, {
    cache: 'no-store',
    timeoutMs: 15000,
  });

/** "This is what I was looking for": starts a new search for the chosen card, in the card's own country. */
export const confirmChoice = (ref: string, choiceId: string) =>
  http<InvestigateStart>(`/api/investigate/${encodeURIComponent(ref)}/confirm`, {
    method: 'POST',
    body: { choiceId },
    timeoutMs: 30000,
  });
