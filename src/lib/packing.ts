import type { CategoryId } from '../data/categories';
import { rankApps } from './rank';
import { filterApps } from './filter';
import { emptyFilters, type Filters, type TravelApp } from './types';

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
