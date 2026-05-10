import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-brand-600 text-white shadow-lg hover:bg-brand-700 hover:shadow-glow focus:ring-brand-500',
  secondary: 'border-2 border-brand-200 bg-white text-brand-700 shadow-sm hover:border-brand-300 hover:bg-brand-50 focus:ring-brand-500',
  outline: 'border-2 border-surface-300 bg-transparent text-surface-700 hover:bg-surface-50 hover:border-surface-400 focus:ring-surface-400',
  danger: 'bg-red-600 text-white shadow-lg hover:bg-red-700 focus:ring-red-500',
  ghost: 'text-surface-600 hover:bg-surface-100 hover:text-surface-900 focus:ring-surface-300',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 min-h-[36px]',
  md: 'px-5 py-2.5 text-sm gap-2 min-h-[44px]',
  lg: 'px-7 py-3.5 text-base gap-2 min-h-[48px]',
};

export default function Button({
  children, variant = 'primary', size = 'md', loading = false, disabled = false,
  className = '', type = 'button', icon: Icon, ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200 hover:scale-[1.02] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {!loading && Icon && <Icon className="h-4 w-4" />}
      {children}
    </button>
  );
}
