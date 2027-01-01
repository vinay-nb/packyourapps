import { ArrowRight } from 'lucide-react';
import { countries } from '../data/countries';
import { tripUrl } from '../lib/trip';
import type { Filters } from '../lib/types';
import { PlaneIcon } from './Icons';
import Select, { type Option } from './Select';
import ShareButton from './ShareButton';

interface Props {
  country: Filters['country'];
  shareTitle: string;
  appCount: number;
  onChange: (country: Filters['country']) => void;
}

const destinations: Option<Filters['country']>[] = [
  { value: '', label: 'Anywhere' },
  ...countries.map(({ code, name }) => ({ value: code, label: name })),
];

const barWidths = [4, 2, 6, 2, 4, 2, 6, 3, 2, 6, 2, 4, 2, 8];

export default function BoardingPass({ country, shareTitle, appCount, onChange }: Props) {
  return (
    <div className="pass">
      <div className="pass-main">
        <div className="pass-top">
          <span>Boarding pass</span>
          <ShareButton label="Share trip" title={shareTitle} getUrl={() => tripUrl(country)} />
        </div>
        <div className="pass-route">
          <p>From<b>Home</b></p>
          <span className="pass-flight"><PlaneIcon /></span>
          <Select label="Going to" value={country} options={destinations} onChange={onChange} />
        </div>
      </div>
      <div className="pass-stub">
        <a className="button" href="#apps">
          {`See all ${appCount} apps`}
          <ArrowRight size={22} strokeWidth={2.5} aria-hidden="true" />
        </a>
        <span className="pass-bars" aria-hidden="true">
          {barWidths.map((width, index) => <i key={index} style={{ width }} />)}
        </span>
      </div>
    </div>
  );
}
