import { useId, useMemo } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/Select';
import { cn } from '@shared/utils';
import type { SelectOption } from './userFormConfig';

interface AdminSelectFieldProps<T extends string> {
  label: string;
  value: T;
  values?: T[];
  options?: SelectOption<T>[];
  className?: string;
  labelClassName?: string;
  triggerClassName?: string;
  onChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
}

const optionLabelSorter = new Intl.Collator('es', {
  sensitivity: 'base',
  numeric: true,
});

export function AdminSelectField<T extends string>({
  label,
  value,
  values = [],
  options,
  className,
  labelClassName,
  triggerClassName,
  onChange,
  placeholder,
  disabled,
}: AdminSelectFieldProps<T>) {
  const labelId = useId();
  const items = useMemo<SelectOption<T>[]>(
    () =>
      [...(options ?? values.map((item) => ({ value: item, label: item })))].sort((left, right) =>
        optionLabelSorter.compare(left.label, right.label)
      ),
    [options, values]
  );

  return (
    <div className={cn("space-y-1.5", className)}>
      <p id={labelId} className={cn("ml-1 text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]", labelClassName)}>
        {label}
      </p>
      <Select value={value} onValueChange={(next) => onChange(next as T)} disabled={disabled}>
        <SelectTrigger aria-labelledby={labelId} className={cn("h-[50px] bg-[var(--surface-base)] text-[var(--text-primary)]", triggerClassName)}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} disabled={item.disabled}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
