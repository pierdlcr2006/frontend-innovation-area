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
      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--color-brand-700)] transition-colors">
        <Search size={18} />
      </div>
      
      <input
        value={value}
        onChange={onChange}
        className={cn(
          "w-full h-11 bg-[var(--surface-subtle)] border border-[var(--border-default)] rounded-2xl text-sm text-[var(--text-secondary)]",
          "placeholder:text-[var(--text-muted)] pl-11 pr-10 outline-none transition-all",
          "focus:border-[var(--border-accent)] focus:bg-[var(--surface-base)] focus:ring-4 focus:ring-[var(--color-brand-100)]/30",
          className
        )}
        {...props}
      />

      {value && (
        <button
          onClick={onClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[var(--text-disabled)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] transition-all"
          type="button"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
