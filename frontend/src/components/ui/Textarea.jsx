import { forwardRef } from 'react';

const Textarea = forwardRef(({ label, error, maxLength, value = '', className = '', ...props }, ref) => {
  const charCount = typeof value === 'string' ? value.length : 0;
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-sm font-medium text-surface-700">{label}</label>}
      <textarea
        ref={ref}
        value={value}
        className={`input-field min-h-[120px] resize-y ${error ? 'border-red-400 focus:border-red-500' : ''} ${className}`}
        maxLength={maxLength}
        {...props}
      />
      <div className="flex justify-between">
        {error && <p className="text-xs font-medium text-red-500">{error}</p>}
        {maxLength && <p className={`ml-auto text-xs ${charCount >= maxLength ? 'text-red-500' : 'text-surface-400'}`}>{charCount}/{maxLength}</p>}
      </div>
    </div>
  );
});
Textarea.displayName = 'Textarea';
export default Textarea;
