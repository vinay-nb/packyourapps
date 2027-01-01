import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useKit } from '../lib/kit';
import { LogoMark } from './Icons';

/** The count is the key, so the link bounces each time it changes. */
export function KitLink() {
  const count = useKit().length;
  return <a key={count} className="kit-link" href="/kit/">{`My kit: ${count}`}</a>;
}

/** Keeps the kit in sight while the header, with its own kit link, is scrolled away. */
export function KitBar() {
  const count = useKit().length;
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);

  useEffect(() => {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const observer = new IntersectionObserver(([entry]) => setIsHeaderVisible(entry.isIntersecting));
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  const countText = count === 1 ? '1 app in your kit' : `${count} apps in your kit`;
  return (
    <div className="kit-bar" role="status">
      {count > 0 && !isHeaderVisible && (
        <a href="/kit/">
          <LogoMark key={count} className="kit-bar-logo" />
          {countText}
          <b>View <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" /></b>
        </a>
      )}
    </div>
  );
}
