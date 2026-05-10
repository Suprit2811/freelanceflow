import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const getPages = () => {
    const pages = [];
    const delta = 2;
    const left = Math.max(2, currentPage - delta);
    const right = Math.min(totalPages - 1, currentPage + delta);

    pages.push(1);
    if (left > 2) pages.push('...');
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < totalPages - 1) pages.push('...');
    if (totalPages > 1) pages.push(totalPages);
    return pages;
  };

  return (
    <div className="flex items-center justify-center gap-1">
      <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}
        className="rounded-lg p-2 text-surface-500 transition-colors hover:bg-surface-100 disabled:opacity-30">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {getPages().map((page, i) => (
        page === '...' ? <span key={`d${i}`} className="px-2 text-surface-400">...</span> :
        <button key={page} onClick={() => onPageChange(page)}
          className={`min-w-[36px] rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${page === currentPage ? 'bg-brand-600 text-white' : 'text-surface-600 hover:bg-surface-100'}`}>
          {page}
        </button>
      ))}
      <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}
        className="rounded-lg p-2 text-surface-500 transition-colors hover:bg-surface-100 disabled:opacity-30">
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
