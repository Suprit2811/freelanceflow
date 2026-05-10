export default function SkeletonCard({ count = 1 }) {
  return Array.from({ length: count }).map((_, i) => (
    <div key={i} className="animate-pulse rounded-2xl border border-surface-200/60 bg-white p-6 shadow-card">
      <div className="mb-4 h-4 w-3/4 rounded bg-surface-200" />
      <div className="mb-2 h-3 w-full rounded bg-surface-100" />
      <div className="mb-2 h-3 w-5/6 rounded bg-surface-100" />
      <div className="mt-4 flex gap-2">
        <div className="h-6 w-16 rounded-full bg-surface-200" />
        <div className="h-6 w-20 rounded-full bg-surface-200" />
      </div>
      <div className="mt-4 flex justify-between">
        <div className="h-8 w-24 rounded-lg bg-surface-200" />
        <div className="h-8 w-24 rounded-lg bg-surface-200" />
      </div>
    </div>
  ));
}
