import { getCategory } from '../data/categories';
import type { PackedApp } from '../lib/packing';
import { mainLink, useDevice } from '../lib/stores';
import AppIcon from './AppIcon';

interface Props {
  destination: string;
  appCount: number;
  packed: PackedApp[];
}

const minFlaps = 9;

/** Keys include the destination, so React replaces the pieces and their animations replay. */
export default function Suitcase({ destination, appCount, packed }: Props) {
  const device = useDevice();
  const letters = [...destination.toUpperCase().padEnd(minFlaps)];

  return (
    <div className="suitcase">
      <div className="suitcase-lid">
        <p className="suitcase-label">
          <span>Packed for</span>
          <span>{`${appCount} apps work here`}</span>
        </p>
        <div
          className="flaps"
          role="img"
          aria-label={destination}
          style={{ '--flaps': letters.length } as React.CSSProperties}
        >
          {letters.map((letter, index) => (
            <span key={`${destination}-${index}`} style={{ animationDelay: `${index * 60}ms` }}>
              {letter}
            </span>
          ))}
        </div>
      </div>
      <div className="suitcase-hinge" aria-hidden="true"><i /><i /></div>
      <div className="suitcase-base">
        <ul>
          {packed.map(({ app, category }, index) => (
            <li key={`${destination}-${app.id}`} style={{ animationDelay: `${250 + index * 90}ms` }}>
              <a href={mainLink(app, device)} target="_blank" rel="noopener">
                <AppIcon app={app} size={46} fallback={category} fallbackSize={28} />
                <b>{app.name}</b>
                <span>{getCategory(category).label}</span>
                <span className="visually-hidden">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="suitcase-handle" aria-hidden="true" />
    </div>
  );
}
