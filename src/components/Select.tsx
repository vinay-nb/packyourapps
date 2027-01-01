import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { findByTyping, isStillTyping, placeMenu, stepIndex } from '../lib/menu';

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
