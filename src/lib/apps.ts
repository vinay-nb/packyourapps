import { getCollection } from 'astro:content';
import type { CategoryId } from '../data/categories';
import type { CountryCode } from '../data/countries';
import { filterApps } from './search';
import { emptyFilters, type Platform, type TravelApp } from './types';

/** Kept as separate files, because icons inside the page would slow every page down. */
const icons = import.meta.glob<string>('../assets/icons/*.webp', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
});

/**
 * The only file that knows where apps are stored.
 * Moving to a CMS or database later means changing getAllApps().
 */
export async function getAllApps(): Promise<TravelApp[]> {
  const entries = await getCollection('apps');
  return entries.map(({ id, data }) => {
    const platforms: Platform[] = [];
    if (data.stores.ios) platforms.push('ios');
    if (data.stores.android) platforms.push('android');
    if (data.web) platforms.push('web');
    return { id, ...data, platforms, icon: icons[`../assets/icons/${id}.webp`] };
  });
}

export async function getAppsByCategory(category: CategoryId) {
  return filterApps(await getAllApps(), { ...emptyFilters, category });
}

export async function getAppsByCountry(country: CountryCode) {
  return filterApps(await getAllApps(), { ...emptyFilters, country });
}

export async function getOfflineApps() {
  return filterApps(await getAllApps(), { ...emptyFilters, offlineOnly: true });
}
