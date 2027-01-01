import { useEffect, useState } from 'react';
import { countries, getCountry } from '../data/countries';
import type { Filters } from './types';

type Destination = Filters['country'];

const storageKey = 'packyourapps:trip';
const urlParam = 'to';
const anywhere = 'anywhere';
const defaultDestination: Destination = 'JP';

function toSlug(country: Destination): string {
  return country ? getCountry(country).slug : anywhere;
}

/** Undefined when the text isn't a destination we know. */
function fromSlug(slug: string | null): Destination | undefined {
  if (slug === anywhere) return '';
  return countries.find((country) => country.slug === slug)?.code;
}

function readSaved(): Destination | undefined {
  try {
    return fromSlug(localStorage.getItem(storageKey));
  } catch {
    return undefined;
  }
}

/** The link to share: the homepage with this destination already chosen. */
export function tripUrl(country: Destination): string {
  const url = new URL('/', window.location.origin);
  url.searchParams.set(urlParam, toSlug(country));
  return url.href;
}

/** Remembers where the visitor is going. A shared link wins over their last trip. */
export function useTrip() {
  const [country, setCountry] = useState<Destination>(defaultDestination);

  useEffect(() => {
    const shared = fromSlug(new URLSearchParams(window.location.search).get(urlParam));
    const remembered = shared ?? readSaved();
    if (remembered !== undefined) setCountry(remembered);
  }, []);

  function chooseCountry(next: Destination) {
    setCountry(next);
    window.history.replaceState(window.history.state, '', tripUrl(next));
    try {
      localStorage.setItem(storageKey, toSlug(next));
    } catch {
      // Storage is blocked. The link in the address bar still remembers the trip.
    }
  }

  return [country, chooseCountry] as const;
}
