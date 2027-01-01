import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useKit } from '../lib/kit';
import { LogoMark } from './Icons';

/** Keeps the kit in sight while the header, with its own kit link, is scrolled away. */
export default function KitBar() {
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
