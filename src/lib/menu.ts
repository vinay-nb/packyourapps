interface MenuOption {
  label: string;
  disabled?: boolean;
}

const gap = 8;
const maxHeight = 340;
const minHeight = 200;

/** Puts the menu under its button, or above it when there's too little room below. */
export function placeMenu(button: HTMLElement, menu: HTMLElement) {
  const field = button.getBoundingClientRect();
  const below = window.innerHeight - field.bottom - gap * 2;
  const above = field.top - gap * 2;
  const opensUp = below < Math.min(minHeight, menu.scrollHeight) && above > below;

  menu.style.maxHeight = `${Math.min(maxHeight, Math.max(opensUp ? above : below, 120))}px`;
  menu.style.minWidth = `${field.width}px`;
  const top = opensUp ? field.top - gap - menu.offsetHeight : field.bottom + gap;
  const left = Math.min(field.left, document.documentElement.clientWidth - menu.offsetWidth - gap);
  // Page coordinates, so the menu stays with its field when the page scrolls.
  menu.style.top = `${top + window.scrollY}px`;
  menu.style.left = `${Math.max(gap, left) + window.scrollX}px`;
}

/** The option an arrow, Home or End key moves to, skipping disabled ones. */
export function stepIndex(options: MenuOption[], from: number, key: string): number {
  const enabled = options.flatMap((option, index) => (option.disabled ? [] : [index]));
  if (key === 'Home') return enabled[0] ?? from;
  if (key === 'End') return enabled.at(-1) ?? from;
  if (key === 'ArrowDown') return enabled.find((index) => index > from) ?? from;
  return enabled.findLast((index) => index < from) ?? from;
}

interface Typed {
  text: string;
  time: number;
}

export function isStillTyping({ text, time }: Typed): boolean {
  return text !== '' && Date.now() - time < 1000;
}

/** Finds an option by its first letters. Letters typed within a second are joined. */
export function findByTyping(options: MenuOption[], key: string, typed: Typed): number {
  typed.text = isStillTyping(typed) ? typed.text + key : key;
  typed.time = Date.now();
  const start = typed.text.toLowerCase();
  return options.findIndex(
    (option) => !option.disabled && option.label.toLowerCase().startsWith(start),
  );
}
