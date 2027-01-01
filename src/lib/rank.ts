import { matchesOwnWords, toTerms } from './search';
import type { Filters, TravelApp } from './types';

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
