import { useMemo } from 'react';
import { getCountry, nameInSentence } from '../data/countries';
import { filterApps } from '../lib/filter';
import { packSuitcase } from '../lib/packing';
import { useTrip } from '../lib/trip';
import { emptyFilters, type TravelApp } from '../lib/types';
import BoardingPass from './BoardingPass';
import Directory from './Directory';
import Scene, { Flight } from './Scene';
import Suitcase from './Suitcase';

/** The hero and the app list share one choice: where the visitor is going. */
export default function Home({ apps }: { apps: TravelApp[] }) {
  const [country, chooseCountry] = useTrip();
  const destination = country ? getCountry(country).name : 'Anywhere';
  const place = country ? nameInSentence(getCountry(country)) : 'anywhere';
  const packed = useMemo(() => packSuitcase(apps, country), [apps, country]);
  const appCount = filterApps(apps, { ...emptyFilters, country }).length;

  return (
    <>
      <section className="hero">
        <Scene />
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1>Land with the right apps</h1>
            <p>
              Tell us where you're going. We'll pack the apps that work there, from the airport cab
              to the train home.
            </p>
            <BoardingPass
              country={country}
              shareTitle={`Travel apps for ${place}`}
              appCount={appCount}
              onChange={chooseCountry}
            />
          </div>
          <div className="hero-art">
            <Flight />
            <Suitcase destination={destination} appCount={appCount} packed={packed} />
          </div>
        </div>
      </section>
      <div className="wrap">
        <Directory
          apps={apps}
          locked={{ country }}
          heading={country ? `What to install for ${place}` : 'What to install anywhere'}
        />
      </div>
    </>
  );
}
