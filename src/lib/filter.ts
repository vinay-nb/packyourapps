import type { CountryCode } from '../data/countries';
import { searchApps } from './search';
import type { Filters, TravelApp } from './types';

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
