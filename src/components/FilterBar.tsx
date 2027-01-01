import { categories } from '../data/categories';
import { countries } from '../data/countries';
import { filterApps } from '../lib/filter';
import type { Filters, TravelApp } from '../lib/types';
import CategoryIcon from './CategoryIcon';
import Select, { type Option } from './Select';

interface Props {
  apps: TravelApp[];
  heading: string;
  filters: Filters;
  locked: Partial<Filters>;
  onChange: (change: Partial<Filters>) => void;
}

const platforms = [
  { id: 'ios', label: 'iPhone' },
  { id: 'android', label: 'Android' },
  { id: 'web', label: 'Web browser' },
] as const;

/** Controls for locked filters, such as the country on /country/japan, are hidden. */
export default function FilterBar({ apps, heading, filters, locked, onChange }: Props) {
  /** How many apps a choice would show, given the other filters. */
  const countWith = (change: Partial<Filters>) => filterApps(apps, { ...filters, ...change }).length;
  const offlineCount = countWith({ offlineOnly: true });
  const allCount = countWith({ category: '' });

  const withCount = <T extends string>(value: T, label: string, count: number): Option<T> => ({
    value,
    label: `${label} (${count})`,
    disabled: count === 0,
  });
  const countryOptions: Option<Filters['country']>[] = [
    { value: '', label: 'Anywhere' },
    ...countries.map(({ code, name }) => withCount(code, name, countWith({ country: code }))),
  ];
  const platformOptions: Option<Filters['platform']>[] = [
    { value: '', label: 'Any device' },
    ...platforms.map(({ id, label }) => withCount(id, label, countWith({ platform: id }))),
  ];

  return (
    <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
      <div className="filter-top">
        <h2>{heading}</h2>
        <label className="field field-search">
          <span>Search apps</span>
          <input
            type="search"
            value={filters.query}
            placeholder="Try “train” or “offline maps”"
            onChange={(event) => onChange({ query: event.target.value })}
          />
        </label>
      </div>

      {!('category' in locked) && (
        <div className="chips" role="group" aria-label="Category">
          <button
            type="button"
            className="chip"
            aria-pressed={filters.category === ''}
            onClick={() => onChange({ category: '' })}
          >
            All <span className="chip-count">{allCount}</span>
          </button>
          {categories.map(({ id, label }) => {
            const count = countWith({ category: id });
            const isSelected = filters.category === id;
            return (
              <button
                key={id}
                type="button"
                className="chip"
                aria-pressed={isSelected}
                disabled={count === 0 && !isSelected}
                onClick={() => onChange({ category: id })}
              >
                <CategoryIcon id={id} />
                {label} <span className="chip-count">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="filter-options">
        {!('country' in locked) && (
          <Select
            label="Going to"
            value={filters.country}
            options={countryOptions}
            onChange={(country) => onChange({ country })}
          />
        )}

        <Select
          label="Device"
          value={filters.platform}
          options={platformOptions}
          onChange={(platform) => onChange({ platform })}
        />

        {!('offlineOnly' in locked) && (
          <label className="check">
            <input
              type="checkbox"
              checked={filters.offlineOnly}
              disabled={offlineCount === 0 && !filters.offlineOnly}
              onChange={(event) => onChange({ offlineOnly: event.target.checked })}
            />
            {`Works offline (${offlineCount})`}
          </label>
        )}
      </div>
    </form>
  );
}
