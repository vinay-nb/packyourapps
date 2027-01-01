import { Check, Plus } from 'lucide-react';
import { getCategory } from '../data/categories';
import { getCountry } from '../data/countries';
import { toggleSaved } from '../lib/kit';
import { installLinks, mainLink, useDevice } from '../lib/stores';
import type { TravelApp } from '../lib/types';
import AppIcon from './AppIcon';

const costLabels = {
  free: 'Free',
  extra: 'Free, paid extras',
  pay: 'Pay per use',
} as const;

const offlineLabels = {
  yes: 'Works offline',
  paid: 'Offline if you pay',
  no: null,
} as const;

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

function coverage({ countries }: TravelApp): string {
  if (countries === 'worldwide') return 'Worldwide';
  return countries.length === 1 ? getCountry(countries[0]).name : `${countries.length} countries`;
}

/** Official artwork. Apple and Google don't allow it to be recoloured or redrawn. */
const badges = {
  ios: { src: '/badges/app-store.svg', alt: 'Download on the App Store', width: 120, height: 40 },
  android: { src: '/badges/google-play.png', alt: 'Get it on Google Play', width: 154, height: 60 },
} as const;

function StoreLinks({ app }: { app: TravelApp }) {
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

export default function AppCard({ app, isSaved }: { app: TravelApp; isSaved: boolean }) {
  const device = useDevice();
  const [mainCategory] = app.categories;
  const offline = offlineLabels[app.offline];
  const isIphoneOnly = app.platforms.join() === 'ios';
  const SaveIcon = isSaved ? Check : Plus;

  return (
    <li className="card">
      <span className="card-icon" title={getCategory(mainCategory).label}>
        <AppIcon app={app} size={60} fallback={mainCategory} fallbackSize={31} />
      </span>
      <div className="card-heading">
        <h3>
          <a href={mainLink(app, device)} target="_blank" rel="noopener">
            {app.name}
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </h3>
        <p>{app.summary}</p>
      </div>
      <button
        type="button"
        className="card-save"
        aria-pressed={isSaved}
        aria-label={`Save ${app.name} to my kit`}
        onClick={() => toggleSaved(app.id)}
      >
        <SaveIcon key={String(isSaved)} size={21} strokeWidth={3} aria-hidden="true" />
      </button>

      <p className="card-best"><b>Best for</b> {app.bestFor}</p>
      <ul className="card-facts">
        <li>{coverage(app)}</li>
        <li>{costLabels[app.cost]}</li>
        {isIphoneOnly && <li>iPhone only</li>}
        {offline && <li><mark>{offline}</mark></li>}
      </ul>
      <StoreLinks app={app} />
      <p className="card-checked">
        Checked <time dateTime={app.checked}>{dateFormat.format(new Date(app.checked))}</time>
      </p>
    </li>
  );
}
