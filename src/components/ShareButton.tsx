import { Check, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Props {
  label: string;
  /** Names the link in the phone's share menu. */
  title: string;
  getUrl: () => string;
}

/** Opens the phone's share menu, or copies the link where there isn't one. */
export default function ShareButton({ label, title, getUrl }: Props) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  async function share() {
    const url = getUrl();
    const isPhone = window.matchMedia('(pointer: coarse)').matches;
    try {
      if (isPhone && navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setMessage('Link copied');
      }
    } catch (error) {
      const wasCancelled = error instanceof DOMException && error.name === 'AbortError';
      if (!wasCancelled) setMessage("Couldn't share");
    }
  }

  const Icon = message === 'Link copied' ? Check : Share2;
  return (
    <button type="button" className="share" onClick={share}>
      <Icon size={17} strokeWidth={2.5} aria-hidden="true" />
      <span aria-live="polite">{message || label}</span>
    </button>
  );
}
