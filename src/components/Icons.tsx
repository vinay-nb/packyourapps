interface IconProps {
  className?: string;
}

const planePath =
  'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z';

/** Points right, so it can follow a flight path. */
export function PlaneIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path transform="rotate(90 12 12)" fill="currentColor" d={planePath} />
    </svg>
  );
}

/** The logo: a suitcase packed with apps. `--mark` colours the case and `--cutout` the apps. */
export function LogoMark({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <path fill="none" stroke="var(--mark)" strokeWidth="5" d="M23 17v-6a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v6" />
      <rect fill="var(--mark)" x="5" y="15" width="54" height="44" rx="10" />
      <g fill="var(--cutout)">
        <rect x="15" y="21.5" width="14.5" height="14.5" rx="3.4" />
        <rect x="34.5" y="21.5" width="14.5" height="14.5" rx="3.4" />
        <rect x="15" y="40.5" width="14.5" height="14.5" rx="3.4" />
        <path transform="translate(30.5 36.5) scale(0.95)" d={planePath} />
      </g>
    </svg>
  );
}
