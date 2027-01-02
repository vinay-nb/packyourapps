/**
 * Moves the planes in browsers without CSS scroll animations, such as iPhones before iOS 26.
 * The animations in flight.css are paused and last one second, so progress is set as a time.
 */
const animationLength = 1000;

/** How far along each animation is, from 0 to 1. Matches the ranges in flight.css. */
function getProgress(): Record<string, number> {
  const page = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const sky = scrollY / (innerHeight * 0.9);
  const footer = document.querySelector('footer')?.getBoundingClientRect();
  const entry = footer ? (innerHeight - footer.top) / Math.min(footer.height, innerHeight) : 0;

  return {
    'take-off': scrollY / (innerHeight * 0.75),
    'sky-clouds': sky,
    'sky-sun': sky,
    'cruise-across': page,
    'cruise-down': page,
    'cruise-heading': page,
    land: (entry - 0.05) / 0.8,
  };
}

function movePlanes() {
  const progress = getProgress();
  for (const animation of document.getAnimations()) {
    if (!(animation instanceof CSSAnimation) || !(animation.animationName in progress)) continue;
    animation.currentTime = Math.min(1, Math.max(0, progress[animation.animationName])) * animationLength;
  }
}

export function startScrollFlight() {
  if (CSS.supports('animation-timeline: scroll()')) return;

  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(movePlanes);
  };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  schedule();
}
