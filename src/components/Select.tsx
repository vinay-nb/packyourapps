import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

interface MenuOption {
  label: string;
  disabled?: boolean;
}

const gap = 8;
const maxHeight = 340;
const minHeight = 200;

/** Puts the menu under its button, or above it when there's too little room below. */
function placeMenu(button: HTMLElement, menu: HTMLElement) {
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
function stepIndex(options: MenuOption[], from: number, key: string): number {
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

function isStillTyping({ text, time }: Typed): boolean {
  return text !== '' && Date.now() - time < 1000;
}

/** Finds an option by its first letters. Letters typed within a second are joined. */
function findByTyping(options: MenuOption[], key: string, typed: Typed): number {
  typed.text = isStillTyping(typed) ? typed.text + key : key;
  typed.time = Date.now();
  const start = typed.text.toLowerCase();
  return options.findIndex(
    (option) => !option.disabled && option.label.toLowerCase().startsWith(start),
  );
}

export interface Option<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

interface Props<T extends string> {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}

/** A dropdown whose menu opens beside the field. Browsers' own menus can cover it. */
export default function Select<T extends string>({ label, value, options, onChange }: Props<T>) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', time: 0 });
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = Math.max(0, options.findIndex((option) => option.value === value));

  useLayoutEffect(() => {
    if (!isOpen || !button.current || !menu.current) return;
    menu.current.showPopover();
    placeMenu(button.current, menu.current);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    menu.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, active]);

  useEffect(() => {
    if (!isOpen) return;
    const close = () => setIsOpen(false);
    window.addEventListener('resize', close);
    return () => window.removeEventListener('resize', close);
  }, [isOpen]);

  function open() {
    setActive(selected);
    setIsOpen(true);
    button.current?.focus(); // Safari doesn't focus a button when it's clicked.
  }

  function choose(index: number) {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    setIsOpen(false);
  }

  function handleKey(event: React.KeyboardEvent) {
    const { key } = event;
    // A space chooses an option, unless it's part of a name being typed: "United S…".
    const isMidName = isOpen && isStillTyping(typed.current);
    const isLetter = key.length === 1 && !event.metaKey && !event.ctrlKey;
    const isTyping = isLetter && (key !== ' ' || isMidName);

    if (key === 'Tab') return setIsOpen(false);
    if (key === 'Escape') {
      if (isOpen) event.preventDefault();
      return setIsOpen(false);
    }
    if (isTyping) {
      event.preventDefault();
      if (!isOpen) open();
      const match = findByTyping(options, key, typed.current);
      if (match >= 0) setActive(match);
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(key)) return;
    event.preventDefault();
    typed.current.text = '';
    if (!isOpen) return open();
    if (key === 'Enter' || key === ' ') return choose(active);
    setActive(stepIndex(options, active, key));
  }

  return (
    <div className="select">
      <span id={`${id}-label`} className="select-label" onClick={() => button.current?.focus()}>
        {label}
      </span>
      <button
        ref={button}
        type="button"
        className="select-button"
        role="combobox"
        aria-labelledby={`${id}-label`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${id}-menu` : undefined}
        aria-activedescendant={isOpen ? `${id}-${active}` : undefined}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        onKeyDown={handleKey}
        onBlur={() => setIsOpen(false)}
      >
        <span>{options[selected].label}</span>
        <ChevronDown size={20} strokeWidth={2.5} aria-hidden="true" />
      </button>
      {isOpen && (
        <ul
          ref={menu}
          id={`${id}-menu`}
          className="select-menu"
          role="listbox"
          aria-labelledby={`${id}-label`}
          popover="manual"
          onMouseDown={(event) => event.preventDefault()}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === selected}
              aria-disabled={option.disabled}
              data-active={index === active || undefined}
              onMouseMove={() => !option.disabled && setActive(index)}
              onClick={() => choose(index)}
            >
              {option.label}
              {index === selected && <Check size={18} strokeWidth={3} aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
