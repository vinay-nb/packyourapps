import { installLinks, useDevice } from '../lib/stores';
import type { TravelApp } from '../lib/types';

/** Official artwork. Apple and Google don't allow it to be recoloured or redrawn. */
const badges = {
  ios: { src: '/badges/app-store.svg', alt: 'Download on the App Store', width: 120, height: 40 },
  android: { src: '/badges/google-play.png', alt: 'Get it on Google Play', width: 154, height: 60 },
} as const;

export default function StoreLinks({ app }: { app: TravelApp }) {
  const device = useDevice();
  return (
    <div className="card-links">
      {installLinks(app, device).map(({ kind, url }) => (
        <a key={kind} href={url} target="_blank" rel="noopener" data-kind={kind}>
          {kind === 'web' ? 'Website' : <img {...badges[kind]} loading="lazy" />}
          <span className="visually-hidden"> for {app.name} (opens in a new tab)</span>
        </a>
      ))}
    </div>
  );
}
