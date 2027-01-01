import type { CountryCode } from './countries';

export interface Poster {
  country: CountryCode;
  sky: string;
  sun: { x: number; color: string };
  /** Drawn back to front on a 360 × 230 canvas. */
  layers: { color: string; path: string }[];
}

export const posters: Poster[] = [
  {
    country: 'JP',
    sky: '#ffe6d6',
    sun: { x: 250, color: '#ff6115' },
    layers: [
      { color: '#ffb48c', path: 'M20 230 140 84q14-12 28 0L300 230z' },
      { color: '#ff6115', path: 'M0 200q90-34 180-8t180-14v52H0z' },
      { color: '#fffcf4', path: 'M140 84q14-12 28 0l26 29-16 10-12-9-13 14-14-13-20 10z' },
    ],
  },
  {
    country: 'IN',
    sky: '#ff6115',
    sun: { x: 84, color: '#fffcf4' },
    layers: [
      { color: '#ff8a50', path: 'M0 190q120-50 360-16v56H0z' },
      { color: '#2b1206', path: 'M0 206h360v24H0z' },
      { color: '#fffcf4', path: 'M196 206v-58h22c-22-26-4-46 17-62 21 16 39 36 17 62h22v58h-26v-22q-13-20-26 0v22zM170 206v-88l6-12 6 12v88zM288 206v-88l6-12 6 12v88z' },
    ],
  },
  {
    country: 'TH',
    sky: '#ffb48c',
    sun: { x: 268, color: '#fffcf4' },
    layers: [
      { color: '#ff6115', path: 'M30 190c4-70 20-118 52-120 30 0 40 60 48 120zM136 190c4-40 14-66 36-66s30 34 36 66z' },
      { color: '#ffe6d6', path: 'M0 186q45-12 90 0t90 0 90 0 90 0v44H0z' },
      { color: '#2b1206', path: 'M176 196q70 26 140-10l10-14-8 2q-12 12-34 14v-20h-52v22q-28 2-56 6z' },
    ],
  },
  {
    country: 'FR',
    sky: '#ff6115',
    sun: { x: 92, color: '#fffcf4' },
    layers: [
      { color: '#ff8a50', path: 'M0 196v-26h40v-14h44v18h52v-12h30v10h100v-16h46v14h48v60H0z' },
      { color: '#ffe6d6', path: 'M0 204h360v26H0z' },
      { color: '#fffcf4', path: 'M232 30h6l6 62 10 44h-38l10-44zM212 136h46v8h-46zM210 144h50l22 60h-26q-4-28-21-28t-21 28h-26z' },
    ],
  },
  {
    country: 'AE',
    sky: '#ffe6d6',
    sun: { x: 92, color: '#ff6115' },
    layers: [
      { color: '#ffb48c', path: 'M0 176q100-60 200-10t160-14v78H0z' },
      { color: '#ff6115', path: 'M0 210q120-54 220-14t140-20v54H0z' },
      { color: '#2b1206', path: 'M246 196l6-60 8-10 4-62 5-42 5 42 4 62 8 10 6 60zM306 196v-52h20v52zM216 196v-38h18v38z' },
    ],
  },
  {
    country: 'AU',
    sky: '#ffb48c',
    sun: { x: 78, color: '#fffcf4' },
    layers: [
      { color: '#ff8a50', path: 'M0 180q80-26 170-12t190-16v78H0z' },
      { color: '#ff6115', path: 'M0 196h360v34H0zM150 184h186v12H150z' },
      { color: '#fffcf4', path: 'M160 184q2-54 46-76 10 42-4 76zM204 184q2-66 56-92 12 52-6 92zM256 184q2-50 44-68 10 38-4 68zM300 184q2-32 28-44 8 24-2 44z' },
    ],
  },
];
