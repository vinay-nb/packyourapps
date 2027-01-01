import { PlaneIcon } from './Icons';

/** The orange sky, sun and mountains behind every page title. */
export default function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      <svg className="scene-land" viewBox="0 0 1360 760" preserveAspectRatio="xMidYMax slice">
        <circle className="scene-sun" cx="985" cy="395" r="330" />
        <g className="scene-clouds">
          <path d="M560 128a17 17 0 0 1 9-31 30 30 0 0 1 56-7 23 23 0 0 1 22 38z" />
          <path d="M1240 236a14 14 0 0 1 8-26 25 25 0 0 1 47-5 19 19 0 0 1 17 31z" />
        </g>
        <path
          className="scene-peaks"
          fill="var(--orange-40)"
          d="M0 610 150 500q16-12 32 0l120 92 96-66q14-10 28 0l150 104 210-120q16-9 32 0l190 112 130-82q14-8 28 0l194 110v110H0z"
        />
        <path fill="var(--orange-15)" d="M0 676q190-82 420-34t440-10 500 6v122H0z" />
        <path fill="var(--cream)" d="M0 726q320-54 700-20t660-14v68H0z" />
      </svg>
    </div>
  );
}

/** A plane that flies in once, drawing its dotted trail. Place it in a positioned parent. */
export function Flight() {
  return (
    <div className="flight" aria-hidden="true">
      <svg className="flight-trail" viewBox="0 0 176 130">
        <path d="M4 124C60 102 120 58 166 4" />
      </svg>
      <PlaneIcon className="flight-plane" />
    </div>
  );
}
