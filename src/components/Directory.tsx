import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { filterApps, rankApps } from '../lib/search';
import { useKit } from '../lib/kit';
import { emptyFilters, type Filters, type TravelApp } from '../lib/types';
import AppCard from './AppCard';
import FilterBar from './FilterBar';

interface PagerProps {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}

function Pager({ page, pageCount, onChange }: PagerProps) {
  if (pageCount < 2) return null;
  return (
    <nav className="pager" aria-label="Pages of apps">
      <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)}>
        <ArrowLeft size={20} strokeWidth={2.5} aria-hidden="true" />
        Previous
      </button>
      <span>{`${page} of ${pageCount}`}</span>
      <button type="button" disabled={page === pageCount} onClick={() => onChange(page + 1)}>
        Next
        <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </nav>
  );
}

interface Props {
  apps: TravelApp[];
  heading: string;
  /** Filters set outside this list. They always win, and their controls are hidden. */
  locked?: Partial<Filters>;
}

/** Three rows on a computer, and under three screens on a phone. */
const pageSize = 9;

export default function Directory({ apps, heading, locked = {} }: Props) {
  const [chosen, setChosen] = useState<Filters>(emptyFilters);
  const resultsTop = useRef<HTMLDivElement>(null);
  const savedIds = useKit();
  const filters = { ...chosen, ...locked };
  const filterKey = JSON.stringify(filters);
  // Remembers which filters the page belongs to, so a new search starts from page 1.
  const [position, setPosition] = useState({ filterKey, page: 1 });
  const page = position.filterKey === filterKey ? position.page : 1;

  const results = useMemo(
    () => rankApps(filterApps(apps, filters), filters),
    [apps, filterKey],
  );
  const pageCount = Math.ceil(results.length / pageSize);
  const first = (page - 1) * pageSize;
  const visible = results.slice(first, first + pageSize);
  const countText = results.length === 1 ? '1 app' : `${results.length} apps`;
  const rangeText = pageCount > 1 ? `, showing ${first + 1} to ${first + visible.length}` : '';
  const isFiltered = JSON.stringify(chosen) !== JSON.stringify(emptyFilters);

  function goToPage(next: number) {
    setPosition({ filterKey, page: next });
    resultsTop.current?.scrollIntoView({ block: 'start' });
  }

  return (
    <section id="apps" className="directory">
      <FilterBar
        apps={apps}
        heading={heading}
        filters={filters}
        locked={locked}
        onChange={(change) => setChosen((current) => ({ ...current, ...change }))}
      />

      <div className="results-bar" ref={resultsTop}>
        <p role="status">{countText + rangeText}</p>
        {isFiltered && (
          <button type="button" className="link-button" onClick={() => setChosen(emptyFilters)}>
            Clear filters
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <ul className="cards">
          {visible.map((app) => (
            <AppCard key={app.id} app={app} isSaved={savedIds.includes(app.id)} />
          ))}
        </ul>
      ) : (
        <p className="empty">No apps match. Try a shorter search or clear the filters.</p>
      )}

      <Pager page={page} pageCount={pageCount} onChange={goToPage} />
    </section>
  );
}
