export default function Card({ children, className = '', onClick }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-surface-200/60 bg-white p-6 shadow-card transition-all duration-200 hover:shadow-card-hover hover:border-brand-200/40 ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
