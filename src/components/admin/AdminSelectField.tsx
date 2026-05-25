import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/Select';
import { cn } from '../../lib/utils';
import type { SelectOption } from '../../features/admin/userFormConfig';

interface AdminSelectFieldProps<T extends string> {
  label: string;
  value: T;
  values?: T[];
  options?: SelectOption<T>[];
  className?: string;
  labelClassName?: string;
  triggerClassName?: string;
  onChange: (value: T) => void;
}

export function AdminSelectField<T extends string>({
  label,
  value,
  values = [],
  options,
  className,
  labelClassName,
  triggerClassName,
  onChange,
}: AdminSelectFieldProps<T>) {
  const items = options ?? values.map((item) => ({ value: item, label: item }));

  return (
    <div className={cn("space-y-1.5", className)}>
      <p className={cn("ml-1 text-[var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]", labelClassName)}>
        {label}
      </p>
      <Select value={value} onValueChange={(next) => onChange(next as T)}>
        <SelectTrigger className={cn("h-[50px] bg-[var(--surface-base)] text-[var(--text-primary)]", triggerClassName)}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
