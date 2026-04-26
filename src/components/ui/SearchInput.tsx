import { Search, X } from 'lucide-react';
import { cn } from '../../lib/utils.ts';
import { type InputHTMLAttributes } from 'react';

interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  onClear?: () => void;
  containerClassName?: string;
}

/**
 * Reusable SearchInput component
 * Follows CDI visual style: soft borders, subtle icons, focus states.
 */
export function SearchInput({ 
  className, 
  onClear, 
  containerClassName, 
  value, 
  onChange, 
  ...props 
}: SearchInputProps) {
  return (
    <div className={cn("relative w-full group", containerClassName)}>
      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[var(--color-brand-600)] transition-colors">
        <Search size={18} />
      </div>
      
      <input
        value={value}
        onChange={onChange}
        className={cn(
          "w-full h-11 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-700",
          "placeholder:text-slate-400 pl-11 pr-10 outline-none transition-all",
          "focus:border-[var(--color-brand-300)] focus:bg-white focus:ring-4 focus:ring-[var(--color-brand-100)]/30",
          className
        )}
        {...props}
      />

      {value && (
        <button
          onClick={onClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-300 hover:text-slate-500 hover:bg-slate-200/50 transition-all"
          type="button"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
