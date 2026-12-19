import React from 'react';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}

const DOTS = '...';

function range(start: number, end: number) {
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

export const Pagination: React.FC<PaginationProps> = ({ page, totalPages, total, onPageChange }) => {
  if (totalPages <= 1) return null;

  const siblings = 1;

  const leftDots = page > 2 + siblings;
  const rightDots = page < totalPages - 1 - siblings;

  const leftRange = range(Math.max(1, page - siblings), Math.min(totalPages, page + siblings));
  const items: (number | typeof DOTS)[] = [];

  if (leftDots) items.push(1, DOTS);
  else if (leftRange[0] > 1) items.push(1);

  items.push(...leftRange);

  if (rightDots) items.push(DOTS);
  else if (leftRange[leftRange.length - 1] < totalPages) items.push(totalPages);

  return (
    <div className="flex items-center justify-between mt-6 px-4">
      <p className="text-sm text-secondaryText">
        Showing <span className="font-medium text-primaryText">{total}</span> results
      </p>
      <div className="flex items-center gap-1">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          className="px-3 py-1.5 border border-border rounded-lg text-sm disabled:opacity-50 disabled:pointer-events-none hover:bg-blue-50 transition-colors"
        >
          Previous
        </button>
        <div className="flex items-center gap-0.5">
          {items.map((item, i) => {
            if (item === DOTS) {
              return (
                <span key={i} className="px-2 py-1.5 text-sm text-secondaryText">
                  {DOTS}
                </span>
              );
            }
            const isActive = item === page;
            return (
              <button
                key={i}
                onClick={() => onPageChange(item)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${isActive ? 'bg-blue-600 text-white' : 'text-secondaryText hover:bg-blue-50 hover:text-primaryText border border-transparent'}`}
              >
                {item}
              </button>
            );
          })}
        </div>
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          className="px-3 py-1.5 border border-border rounded-lg text-sm disabled:opacity-50 disabled:pointer-events-none hover:bg-blue-50 transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
};
