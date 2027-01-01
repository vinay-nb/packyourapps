import { ArrowLeft, ArrowRight } from 'lucide-react';

interface Props {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}

export default function Pager({ page, pageCount, onChange }: Props) {
  if (pageCount < 2) return null;
  return (
    <nav className="pager" aria-label="Pages of apps">
      <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)}>
        <ArrowLeft size={20} strokeWidth={2.5} aria-hidden="true" />
        Previous
      </button>
      <span>{`${page} of ${pageCount}`}</span>
      <button type="button" disabled={page === pageCount} onClick={() => onChange(page + 1)}>
        Next
        <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </nav>
  );
}
