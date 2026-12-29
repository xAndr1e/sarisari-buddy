'use client';

import {
  Children,
  cloneElement,
  isValidElement,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const navButton =
  'inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-line bg-surface px-2 text-sm font-medium text-ink transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-surface';

export type PaginationControlsProps = {
  start: number;
  end: number;
  total: number;
  current: number;
  totalPages: number;
  label?: string;
  onPageChange: (page: number) => void;
  className?: string;
};

export function PaginationControls({
  start,
  end,
  total,
  current,
  totalPages,
  label = 'rows',
  onPageChange,
  className = '',
}: PaginationControlsProps) {
  if (totalPages <= 1) return null;

  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm text-muted ${className}`}>
      <span>
        Showing <span className="font-medium text-ink">{start}–{end}</span> of{' '}
        <span className="font-medium text-ink">{total}</span> {label}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={navButton}
          onClick={() => onPageChange(Math.max(1, current - 1))}
          disabled={current === 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <span className="min-w-20 text-center text-sm font-medium text-ink">
          Page {current} of {totalPages}
        </span>
        <button
          type="button"
          className={navButton}
          onClick={() => onPageChange(Math.min(totalPages, current + 1))}
          disabled={current === totalPages}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

type Props = {
  children: ReactNode;
  pageSize?: number;
  label?: string;
  className?: string;
};

export function PaginatedTable({ children, pageSize = 10, label = 'rows', className = '' }: Props) {
  const [page, setPage] = useState(1);

  const parts = Children.toArray(children);
  const thead = parts.find((part) => isValidElement(part) && part.type === 'thead');
  const tbody = parts.find((part) => isValidElement(part) && part.type === 'tbody');
  const rows =
    tbody && isValidElement(tbody)
      ? Children.toArray((tbody.props as { children?: ReactNode }).children)
      : [];

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, totalPages);
  const start = rows.length === 0 ? 0 : (current - 1) * pageSize + 1;
  const end = Math.min(current * pageSize, rows.length);
  const visibleRows = rows.slice((current - 1) * pageSize, current * pageSize);

  return (
    <div className={className}>
      <div className="overflow-x-auto">
        <table className="data-table min-w-full text-sm">
          {thead}
          {tbody && isValidElement(tbody)
            ? cloneElement(tbody as ReactElement<{ children?: ReactNode }>, {}, visibleRows)
            : tbody}
        </table>
      </div>

      <PaginationControls
        start={start}
        end={end}
        total={rows.length}
        current={current}
        totalPages={totalPages}
        label={label}
        onPageChange={setPage}
        className="border-t border-line"
      />
    </div>
  );
}
