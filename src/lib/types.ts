import type { CollectionEntry } from 'astro:content';
import type { CategoryId } from '../data/categories';
import type { CountryCode } from '../data/countries';

export type Platform = 'ios' | 'android' | 'web';
export type TravelApp = CollectionEntry<'apps'>['data'] & {
  id: string;
  platforms: Platform[];
  /** The official icon. Apps without one show their category's icon. */
  icon?: string;
};

/** An empty string means "any". */
export interface Filters {
  query: string;
  category: CategoryId | '';
  country: CountryCode | '';
  platform: Platform | '';
  offlineOnly: boolean;
}

export const emptyFilters: Filters = {
  query: '',
  category: '',
  country: '',
  platform: '',
  offlineOnly: false,
};
