import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, max = 5, size = 'sm', interactive = false, onChange }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-5 w-5', lg: 'h-6 w-6' };
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <button key={i} type="button" disabled={!interactive}
          onClick={() => interactive && onChange?.(i + 1)}
          className={interactive ? 'cursor-pointer transition-transform hover:scale-110' : 'cursor-default'}>
          <Star className={`${sizes[size]} ${i < Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-surface-200 text-surface-200'}`} />
        </button>
      ))}
      {!interactive && rating > 0 && <span className="ml-1 text-xs font-semibold text-surface-600">{Number(rating).toFixed(1)}</span>}
    </div>
  );
}
