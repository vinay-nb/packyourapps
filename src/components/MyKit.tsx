import { useEffect, useState } from 'react';
import { kitUrl, readSharedKit, saveAll, useKit } from '../lib/kit';
import type { TravelApp } from '../lib/types';
import AppCard from './AppCard';
import ShareButton from './ShareButton';

const countApps = (count: number) => (count === 1 ? '1 app' : `${count} apps`);

export default function MyKit({ apps }: { apps: TravelApp[] }) {
  const savedIds = useKit();
  const [sharedIds, setSharedIds] = useState<string[]>([]);
  useEffect(() => setSharedIds(readSharedKit()), []);

  const sharedApps = apps.filter((app) => sharedIds.includes(app.id));
  const isShared = sharedApps.length > 0;
  const shownApps = isShared ? sharedApps : apps.filter((app) => savedIds.includes(app.id));

  /** Leaves the shared link, so a refresh shows the visitor's own kit. */
  function showMyKit() {
    window.history.replaceState(null, '', '/kit/');
    setSharedIds([]);
  }

  function saveShared() {
    saveAll(sharedApps.map((app) => app.id));
    showMyKit();
  }

  if (shownApps.length === 0) {
    return (
      <div className="empty">
        <p>Your kit is empty. Press + on any app to save it here.</p>
        <a className="button" href="/#apps">Browse apps</a>
      </div>
    );
  }
  return (
    <>
      <div className="kit-actions">
        <h2>{isShared ? 'A kit shared with you' : countApps(shownApps.length)}</h2>
        {isShared ? (
          <>
            <button type="button" className="button" onClick={saveShared}>
              {`Save ${countApps(sharedApps.length)} to my kit`}
            </button>
            <button type="button" className="link-button" onClick={showMyKit}>See my own kit</button>
          </>
        ) : (
          <ShareButton label="Share kit" title="My travel apps" getUrl={() => kitUrl(savedIds)} />
        )}
      </div>
      <ul className="cards kit-cards">
        {shownApps.map((app) => (
          <AppCard key={app.id} app={app} isSaved={savedIds.includes(app.id)} />
        ))}
      </ul>
    </>
  );
}
