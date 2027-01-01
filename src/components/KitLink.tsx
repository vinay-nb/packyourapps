import { useKit } from '../lib/kit';

/** The count is the key, so the link bounces each time it changes. */
export default function KitLink() {
  const count = useKit().length;
  return <a key={count} className="kit-link" href="/kit/">{`My kit: ${count}`}</a>;
}
