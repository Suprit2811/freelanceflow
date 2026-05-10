import { Loader2 } from 'lucide-react';

export default function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'h-5 w-5', md: 'h-8 w-8', lg: 'h-12 w-12' };
  return <Loader2 className={`${sizes[size]} animate-spin text-brand-600 ${className}`} />;
}
