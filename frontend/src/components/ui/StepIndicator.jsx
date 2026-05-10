import { Check } from 'lucide-react';

export default function StepIndicator({ steps = [], currentStep = 0 }) {
  return (
    <div className="flex items-center justify-center">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center">
          <div className="flex flex-col items-center">
            <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-all ${
              i < currentStep ? 'bg-brand-600 text-white' : i === currentStep ? 'bg-brand-600 text-white ring-4 ring-brand-100' : 'bg-surface-200 text-surface-500'
            }`}>
              {i < currentStep ? <Check className="h-5 w-5" /> : i + 1}
            </div>
            <span className={`mt-2 text-xs font-medium ${i <= currentStep ? 'text-brand-600' : 'text-surface-400'}`}>{step}</span>
          </div>
          {i < steps.length - 1 && (
            <div className={`mx-4 h-0.5 w-16 transition-colors ${i < currentStep ? 'bg-brand-600' : 'bg-surface-200'}`} />
          )}
        </div>
      ))}
    </div>
  );
}
