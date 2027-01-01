import { useSyncExternalStore } from 'react';
import type { TravelApp } from './types';

export type Device = 'ios' | 'android' | 'desktop';

export interface InstallLink {
  kind: 'ios' | 'android' | 'web';
  url: string;
}

function detectDevice(): Device {
  const { userAgent, maxTouchPoints } = navigator;
  if (/android/i.test(userAgent)) return 'android';
  // iPads say they are Macs, but Macs have no touch screen.
  const isIpad = /macintosh/i.test(userAgent) && maxTouchPoints > 1;
  return isIpad || /iphone|ipad|ipod/i.test(userAgent) ? 'ios' : 'desktop';
}

const neverChanges = () => () => {};

/** Pages are built before we know the visitor's device, so the first render says "desktop". */
export function useDevice(): Device {
  return useSyncExternalStore(neverChanges, detectDevice, () => 'desktop');
}

/**
 * Where to get an app, with the visitor's own store first.
 * The App Store link is always included: Apple requires it wherever we show an app's icon.
 */
export function installLinks(app: TravelApp, device: Device): InstallLink[] {
  const { ios, android } = app.stores;
  const links: InstallLink[] = [];
  if (ios) links.push({ kind: 'ios', url: `https://apps.apple.com/app/id${ios}` });
  if (android && device !== 'ios') {
    links.push({
      kind: 'android',
      url: `https://play.google.com/store/apps/details?id=${android}`,
    });
  }
  if (device === 'android') links.reverse();

  const canInstall = device === 'desktop' ? links.length > 0 : Boolean(app.stores[device]);
  if (app.web || !canInstall) links.push({ kind: 'web', url: app.url });
  return links;
}

/** The one link to use for a tap: the phone's own store, or else the website. */
export function mainLink(app: TravelApp, device: Device): string {
  return installLinks(app, device).find(({ kind }) => kind === device)?.url ?? app.url;
}
