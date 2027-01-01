import { siteName } from '../data/site';
import type { TravelApp } from './types';

/** Structured data: facts about a page in the format search engines read (schema.org). */
export type Schema = Record<string, unknown>;

export function breadcrumbSchema(site: URL | undefined, name: string, path: string): Schema {
  const url = (to: string) => (site ? new URL(to, site).href : to);
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: siteName, item: url('/') },
      { '@type': 'ListItem', position: 2, name, item: url(path) },
    ],
  };
}

export function appListSchema(name: string, apps: TravelApp[]): Schema {
  return {
    '@type': 'ItemList',
    name,
    numberOfItems: apps.length,
    itemListElement: apps.map((app, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: app.name,
      url: app.url,
    })),
  };
}

export function siteSchema(site: URL | undefined): Schema {
  return {
    '@type': 'WebSite',
    name: siteName,
    description: 'A directory of useful travel apps by country and category.',
    ...(site && { url: site.href }),
  };
}

/** Escapes "<" so text from our data can never close the script tag early. */
export function toJsonLd(items: Schema[]): string {
  const data = { '@context': 'https://schema.org', '@graph': items };
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}
