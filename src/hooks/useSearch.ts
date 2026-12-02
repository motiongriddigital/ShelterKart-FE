'use client';
import { useCustomResearch } from '@/hooks/useCustomResearch';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEMO_RECORDS } from '@/constants/demoRecords';
import { MARKETS } from '@/constants/markets';
import { IS_DEMO, SEARCH_API } from '@/configs/env';
import { matchDemoRecords, splitByMarket } from '@/utils/demoSearch';
import { findDossier } from '@/utils/dossiers';
import { useT } from '@/hooks/useT';
import { usePendingSearch } from '@/store/pendingSearch';
import { usePreferences } from '@/store/preferences';
import { confirmChoice, getInvestigation, startInvestigation } from '@/services/investigate';
import { ApiError } from '@/services/http';
import { failureMessage, isAuthRequired } from '@/utils/apiErrors';
import { inMarket, isRealPlace, marketIso } from '@/utils/country';
import type {
  ChoiceCard,
  Confirm,
  InvestigateReport,
  InvestigateStart,
  NotFound,
} from '@/types/investigate';
import { getAuthSession } from '@/services/auth';
import { track } from '@/services/track';
import { RESUME_SEARCH_PATH, signInPath } from '@/constants/auth';
import type { DemoHit, DemoRecord } from '@/types/search';
import type { SampleDossier } from '@/types/report';

export type SearchView =
  | { mode: 'idle' }
  | { mode: 'empty' }
  | { mode: 'live'; message: string }
  | { mode: 'list'; hits: DemoHit[]; didYouMean?: string }
  | { mode: 'record'; record: DemoRecord; back: DemoHit[] | null }
  // Nothing in the selected country, or several companies of one name: the buyer chooses before anything is researched.
  | {
      mode: 'choices';
      kind: 'project' | 'developer';
      message: string;
      cards: ChoiceCard[];
      ref?: string;
      demo?: boolean;
    };

// The search box state machine. In demo mode a search matches the illustrative records; live, every search is a real
// research. A 401 `auth_required` saves the search, opens the sign-in page and runs it again on the way back.
type Options = { onDossier?: (id: string) => void };

const demoCard = (r: DemoRecord): ChoiceCard => ({
  id: r.reg,
  kind: 'project',
  name: r.name,
  developer: r.developer,
  city: `${r.locality}, ${r.city}`,
  state: '',
  country: r.flag.toUpperCase(),
  countryName: r.country,
  registrationId: r.reg,
  projects: null,
  source: { label: 'Demo records', url: '' },
  confidence: 'medium',
  reason: 'Matches the name you typed',
});

const sampleCard = (x: SampleDossier): ChoiceCard => ({
  id: x.id,
  kind: 'project',
  name: x.title,
  developer: '',
  city: x.city,
  state: '',
  country: x.home ?? '',
  countryName: x.country,
  registrationId: x.ids[0] ?? '',
  projects: null,
  source: { label: 'Sample report', url: '' },
  confidence: 'high',
  reason: 'Matches the name you typed',
});

export function useSearch({ onDossier }: Options = {}) {
  const t = useT();
  const router = useRouter();
  const research = useCustomResearch();
  const [query, setQuery] = useState('');
  const [view, setView] = useState<SearchView>({ mode: 'idle' });
  const [visible, setVisible] = useState(false);

  const market = usePreferences((st) => st.market);
  const country = MARKETS[market].label;

  // Demo mode: the illustrative records, and only those of the selected country count. Records of other countries are offered as cards ("not found in <country>").
  const showResults = useCallback(
    (q: string) => {
      const hits = matchDemoRecords(q, DEMO_RECORDS);
      const { here, elsewhere } = splitByMarket(hits, market);
      if (!here.length && elsewhere.length) {
        setView({
          mode: 'choices',
          kind: 'project',
          demo: true,
          message: t(
            'Not found in {country}. It exists in other countries. Is this what you were looking for?',
            { country },
          ),
          cards: elsewhere.slice(0, 5).map((h) => demoCard(h.r)),
        });
      } else if (!here.length) setView({ mode: 'empty' });
      else if (here.length === 1) setView({ mode: 'record', record: here[0].r, back: null });
      else
        setView({
          mode: 'list',
          hits: here,
          didYouMean: here[0].typo ? here[0].r.name : undefined,
        });
      setVisible(true);
    },
    [market, country, t],
  );

  // The search needs an account: keep what was typed, open the sign-in page, and come back to run it.
  const sendToSignIn = useCallback(
    (q: string) => {
      usePendingSearch.getState().remember({ query: q });
      track('signin_wall', { path: '/' });
      setView({
        mode: 'live',
        message: t('Please sign in to see your results. Your search is saved.'),
      });
      setVisible(true);
      router.push(signInPath(RESUME_SEARCH_PATH));
    },
    [t, router],
  );

  const [busy, setBusy] = useState(false);
  const alive = useRef(true);
  useEffect(() => () => void (alive.current = false), []);

  // What a search answered when it cannot go on without a choice: the message and the cards.
  const showChoice = useCallback(
    (kind: 'project' | 'developer', message: string, cards: ChoiceCard[], ref: string) => {
      setView({ mode: 'choices', kind, message, cards, ref });
      setVisible(true);
    },
    [],
  );
  const showNotFound = useCallback(
    (nf: NotFound, ref: string) => showChoice('project', nf.message, nf.suggestions, ref),
    [showChoice],
  );
  const showConfirm = useCallback(
    (c: Confirm, ref: string) => showChoice(c.kind, c.message, c.candidates, ref),
    [showChoice],
  );

  // Follows a started search: choices come at once or after the first look; a report opens its page (the server's own page, with the PDF).
  const follow = useCallback(
    async (first: InvestigateStart) => {
      if (first.state === 'needs_confirmation' && first.confirm)
        return showConfirm(first.confirm, first.ref);
      if (first.state === 'not_found_in_country' && first.notFound)
        return showNotFound(first.notFound, first.ref);
      for (let i = 0; i < 200 && alive.current; i++) {
        const r: InvestigateReport = await getInvestigation(first.ref);
        if (r.ready) {
          window.location.assign(`/r/${encodeURIComponent(first.ref)}`);
          return;
        }
        if (r.state === 'not_found_in_country' && r.notFound)
          return showNotFound(r.notFound, first.ref);
        if (r.state === 'needs_confirmation' && r.confirm) return showConfirm(r.confirm, first.ref);
        if (r.state === 'unavailable') {
          setView({
            mode: 'live',
            message:
              r.message || r.error || t('The research could not be completed. Please try again.'),
          });
          return;
        }
        await new Promise((res) => setTimeout(res, 1200));
      }
      setView({ mode: 'live', message: t('That took too long. Please try again.') });
    },
    [showConfirm, showNotFound, t],
  );

  const guard = useCallback(
    async (run: () => Promise<void>, onAuth?: () => void) => {
      setBusy(true);
      try {
        await run();
      } catch (e) {
        if (isAuthRequired(e) && onAuth) return void onAuth();
        const body = e instanceof ApiError ? (e.body as { error?: string } | undefined) : undefined;
        setView({ mode: 'live', message: body?.error ? t(body.error) : failureMessage(e, t) });
      } finally {
        if (alive.current) setBusy(false);
      }
    },
    [t],
  );

  // Live search on the main server: the selected country and a place the buyer chose are sent with the name.
  const runInvestigation = useCallback(
    async (q: string, onAuth?: () => void) => {
      const { market: m, city } = usePreferences.getState();
      setView({
        mode: 'live',
        message: t('Searching in {country}. This takes a few seconds.', {
          country: MARKETS[m].label,
        }),
      });
      setVisible(true);
      await guard(async () => {
        await follow(
          await startInvestigation({
            query: q,
            country: marketIso(m),
            market: MARKETS[m].label,
            ...(isRealPlace(city) ? { location: city } : {}),
          }),
        );
      }, onAuth);
    },
    [follow, guard, t],
  );

  // The buyer picked a card: demo cards open the record or the sample report; live cards start the confirmed search.
  const choose = useCallback(
    async (card: ChoiceCard) => {
      const v = view;
      if (v.mode !== 'choices') return;
      if (v.demo) {
        const rec = DEMO_RECORDS.find((r) => r.reg === card.registrationId);
        const sample = findDossier(card.name) ?? findDossier(card.registrationId);
        if (sample && onDossier) {
          setVisible(false);
          onDossier(sample.id);
        } else if (rec) setView({ mode: 'record', record: rec, back: null });
        return;
      }
      if (!v.ref) return;
      setView({ mode: 'live', message: t('Searching for {name}.', { name: card.name }) });
      await guard(
        async () => follow(await confirmChoice(v.ref as string, card.id)),
        () => sendToSignIn(card.name),
      );
    },
    [view, onDossier, guard, follow, sendToSignIn, t],
  );

  // Researches the property by name; the report page opens when the answer arrives.
  const runResearch = useCallback(
    async (q: string) => {
      setView({ mode: 'live', message: t('Researching this property. This takes a few seconds.') });
      setVisible(true);
      if (SEARCH_API === 'investigate') return runInvestigation(q, () => sendToSignIn(q));
      const problem = await research.search(q, () => sendToSignIn(q));
      if (problem) setView({ mode: 'live', message: problem });
    },
    [research, t, sendToSignIn, runInvestigation],
  );

  // The search button. Live, it researches the typed name, after a sign-in if the reader has none.
  const submit = useCallback(
    async (text?: string) => {
      const q = (text ?? query).trim();
      if (!q) return;
      if (text !== undefined) setQuery(text);
      if (!IS_DEMO) {
        if (research.busy) return;
        // Signed out: go to sign-in now rather than start a search that would be refused. If the check itself fails,
        // the search starts and the server's 401 does the same.
        const session = await getAuthSession().catch(() => undefined);
        if (session && !session.authenticated) return sendToSignIn(q);
        return runResearch(q);
      }
      const dossier = findDossier(q);
      if (dossier && onDossier && inMarket(dossier.home, usePreferences.getState().market)) {
        setVisible(false);
        onDossier(dossier.id);
        return;
      }
      // A sample report of another country is not opened for this country: it is offered as a card, like any result found elsewhere.
      if (dossier && onDossier) {
        setView({
          mode: 'choices',
          kind: 'project',
          demo: true,
          message: t(
            'Not found in {country}. It exists in another country. Is this what you were looking for?',
            { country },
          ),
          cards: [sampleCard(dossier)],
        });
        setVisible(true);
        return;
      }
      showResults(q);
    },
    [query, showResults, onDossier, research.busy, runResearch, sendToSignIn, country, t],
  );

  // Back from signing in (sign-in is another layout, so the page loads afresh): the saved search runs again.
  useEffect(() => {
    if (IS_DEMO) return;
    usePendingSearch.persist.rehydrate();
    const url = new URL(window.location.href);
    if (url.searchParams.get('resume') !== 'search') return;
    window.history.replaceState(null, '', url.pathname);
    const saved = usePendingSearch.getState().take();
    if (!saved) return;
    setQuery(saved.query);
    runResearch(saved.query);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once, when the search box appears
  }, []);

  const pickDidYouMean = useCallback(
    (name: string) => {
      setQuery(name);
      showResults(name);
    },
    [showResults],
  );

  const showRecord = useCallback(
    (record: DemoRecord, back: DemoHit[]) => setView({ mode: 'record', record, back }),
    [],
  );

  const backToResults = useCallback(() => showResults(query.trim()), [query, showResults]);
  const hide = useCallback(() => setVisible(false), []);

  return useMemo(
    () => ({
      query,
      setQuery,
      researching: research.busy || busy,
      view,
      visible,
      submit,
      pickDidYouMean,
      showRecord,
      backToResults,
      choose,
      hide,
    }),
    [
      query,
      research.busy,
      busy,
      view,
      visible,
      submit,
      pickDidYouMean,
      showRecord,
      backToResults,
      choose,
      hide,
    ],
  );
}
