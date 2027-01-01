import { type CategoryId, getCategory } from '../data/categories';
import { type CountryCode, getCountry } from '../data/countries';
import { emptyFilters, type Filters, type TravelApp } from './types';

const platformWords = { ios: 'ios iphone ipad', android: 'android', web: 'web browser' } as const;
const smallWords = new Set(
  'a an and app apps at best do for from get good how i in is me my near need of on or the to use with'
    .split(' '),
);

interface AppWords {
  /** Words from the app itself. */
  own: string[];
  /** Words it shares with others, such as its category and countries. */
  shared: string[];
}

const wordCache = new WeakMap<TravelApp, AppWords>();

function toWords(text: string): string[] {
  return text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

function getWords(app: TravelApp): AppWords {
  const cached = wordCache.get(app);
  if (cached) return cached;

  const own = [app.name, app.summary, app.bestFor, app.keywords ?? ''];
  const shared = app.categories.map(getCategory).map((c) => `${c.label} ${c.keywords}`);
  if (app.countries === 'worldwide') shared.push('worldwide');
  else shared.push(...app.countries.map(getCountry).map((c) => `${c.name} ${c.keywords}`));
  shared.push(...app.platforms.map((platform) => platformWords[platform]));
  if (app.cost !== 'pay') shared.push('free');
  if (app.offline !== 'no') shared.push('offline');

  const words = { own: toWords(own.join(' ')), shared: toWords(shared.join(' ')) };
  wordCache.set(app, words);
  return words;
}

/** "hotels" should also find "hotel". Short words like "bus" are left alone. */
function singular(word: string): string {
  return word.length > 3 ? word.replace(/s$/, '') : word;
}

/** The words that matter in a search: "best app for trains" becomes "train". */
export function toTerms(query: string): string[] {
  const words = toWords(query);
  const useful = words.filter((word) => !smallWords.has(word));
  return (useful.length > 0 ? useful : words).map(singular);
}

const startsWith = (term: string) => (word: string) => word.startsWith(term);

/** True when two words differ by at most one added, missing, wrong or swapped letter. */
function isOneTypoAway(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start += 1;
  const restA = a.slice(start);
  const restB = b.slice(start);
  const isSwap =
    restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2);
  return (
    isSwap ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    restA.slice(1) === restB.slice(1)
  );
}

/** Short words have too many neighbours to guess at: "bolt" is one letter from "bold". */
const isTypoOf = (term: string) => (word: string) => term.length > 4 && isOneTypoAway(term, word);

/** Whether every term describes this app itself, and not only its category or country. */
export function matchesOwnWords(app: TravelApp, terms: string[]): boolean {
  const { own } = getWords(app);
  return terms.every((term) => own.some(startsWith(term)));
}

/** A short term must be a whole word, so "sim" doesn't find "simple". */
const isStrictMatch = (term: string) => (word: string) =>
  term.length > 3 ? word.startsWith(term) : singular(word) === term || word === `${term}s`;

/** Tries strict matches, then the start of a word, then typos, and stops at the first success. */
export function searchApps(apps: TravelApp[], query: string): TravelApp[] {
  const terms = toTerms(query);
  if (terms.length === 0) return apps;

  const findWith = (test: (term: string) => (word: string) => boolean) =>
    apps.filter((app) => {
      const { own, shared } = getWords(app);
      return terms.every((term) => own.some(test(term)) || shared.some(test(term)));
    });

  for (const test of [isStrictMatch, startsWith]) {
    const found = findWith(test);
    if (found.length > 0) return found;
  }
  return findWith((term) => (word) => startsWith(term)(word) || isTypoOf(term)(word));
}

export function worksIn(app: TravelApp, country: CountryCode): boolean {
  return app.countries === 'worldwide' || app.countries.includes(country);
}

export function filterApps(apps: TravelApp[], filters: Filters): TravelApp[] {
  const { query, category, country, platform, offlineOnly } = filters;
  const matching = apps.filter(
    (app) =>
      (!category || app.categories.includes(category)) &&
      (!country || worksIn(app, country)) &&
      (!platform || app.platforms.includes(platform)) &&
      (!offlineOnly || app.offline !== 'no'),
  );
  return searchApps(matching, query);
}

/** Bigger numbers win when two signals disagree. Never add points for paying apps. */
const points = { nameMatch: 100, ownWords: 40, mainCategory: 20, coverage: 10, offline: 2 } as const;

/** How useful an app is for the current search. Higher scores are listed first. */
function scoreApp(app: TravelApp, filters: Filters): number {
  const query = filters.query.trim().toLowerCase();
  const isLocal = app.countries !== 'worldwide';
  // With a country chosen, local apps lead. Otherwise, apps that work everywhere do.
  const coverageFits = filters.country ? isLocal : !isLocal;

  let score = 0;
  if (query && app.name.toLowerCase().startsWith(query)) score += points.nameMatch;
  if (query && matchesOwnWords(app, toTerms(query))) score += points.ownWords;
  if (filters.category && app.categories[0] === filters.category) score += points.mainCategory;
  if (coverageFits) score += points.coverage;
  // Among local apps, one made for a single country beats one covering many.
  if (filters.country && isLocal) score -= app.countries.length / 4;
  if (app.offline === 'yes') score += points.offline;
  return score;
}

/** Best score first. Ties are listed alphabetically. */
export function rankApps(apps: TravelApp[], filters: Filters): TravelApp[] {
  return [...apps].sort(
    (a, b) => scoreApp(b, filters) - scoreApp(a, filters) || a.name.localeCompare(b.name, 'en'),
  );
}

/** What a traveller needs first. Earlier categories get a place in the suitcase first. */
const packingOrder: CategoryId[] = [
  'cabs', 'transit', 'trains', 'maps', 'translation', 'esim', 'money', 'flights', 'stays',
];
const suitcaseSize = 6;

export interface PackedApp {
  app: TravelApp;
  category: CategoryId;
}

/** Fills the suitcase with the best app from each category for a country. */
export function packSuitcase(apps: TravelApp[], country: Filters['country']): PackedApp[] {
  const packed: PackedApp[] = [];
  for (const category of packingOrder) {
    if (packed.length === suitcaseSize) break;
    const filters = { ...emptyFilters, country, category };
    const best = rankApps(filterApps(apps, filters), filters).find(
      (app) => !packed.some((item) => item.app.id === app.id),
    );
    if (best) packed.push({ app: best, category });
  }
  return packed;
}
