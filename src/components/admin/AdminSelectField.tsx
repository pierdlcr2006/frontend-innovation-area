import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/Select';
import type { SelectOption } from '../../features/admin/userFormConfig';

interface AdminSelectFieldProps<T extends string> {
  label: string;
  value: T;
  values?: T[];
  options?: SelectOption<T>[];
  onChange: (value: T) => void;
}

export function AdminSelectField<T extends string>({
  label,
  value,
  values = [],
  options,
  onChange,
}: AdminSelectFieldProps<T>) {
  const items = options ?? values.map((item) => ({ value: item, label: item }));

  return (
    <div className="space-y-1.5">
      <p className="ml-1 text-[var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
        {label}
      </p>
      <Select value={value} onValueChange={(next) => onChange(next as T)}>
        <SelectTrigger className="h-[50px] bg-[var(--surface-base)] text-[var(--text-primary)]">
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
