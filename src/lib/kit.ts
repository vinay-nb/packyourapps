import { useSyncExternalStore } from 'react';

/** "My kit": the app IDs a visitor has saved, kept in their own browser. */
const storageKey = 'packyourapps:kit';
const urlParam = 'apps';
const listeners = new Set<() => void>();

/** Used when the browser blocks storage, so saving still works until the page closes. */
let fallback = '[]';

function readRaw(): string {
  try {
    return localStorage.getItem(storageKey) ?? '[]';
  } catch {
    return fallback;
  }
}

function parse(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function write(ids: string[]) {
  fallback = JSON.stringify(ids);
  try {
    localStorage.setItem(storageKey, fallback);
  } catch {
    // Storage is blocked or full. The fallback above keeps the kit for this visit.
  }
  listeners.forEach((listener) => listener());
}

export function toggleSaved(id: string) {
  const ids = parse(readRaw());
  write(ids.includes(id) ? ids.filter((saved) => saved !== id) : [...ids, id]);
}

export function saveAll(newIds: string[]) {
  write([...new Set([...parse(readRaw()), ...newIds])]);
}

/** A link that shows these apps to someone else, without changing their kit. */
export function kitUrl(ids: string[]): string {
  return `${window.location.origin}/kit/?${urlParam}=${ids.join(',')}`;
}

/** The app IDs in a shared link. They may be out of date, so match them to real apps. */
export function readSharedKit(): string[] {
  const shared = new URLSearchParams(window.location.search).get(urlParam);
  return shared ? shared.split(',') : [];
}

export function useKit(): string[] {
  return parse(useSyncExternalStore(subscribe, readRaw, () => '[]'));
}
