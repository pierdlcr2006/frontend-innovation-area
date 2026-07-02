import type { ReactNode } from 'react';
import { Card } from '../ui/Card';

export interface ProfileInfoItem {
  icon: ReactNode;
  label: string;
  value: string;
  /** Clase de fondo del icono (token), p.ej. 'bg-[var(--color-brand-100)]'. */
  iconClassName: string;
}

interface ProfileInfoGridProps {
  items: ProfileInfoItem[];
}

/** Fila de tarjetas con datos institucionales de solo lectura del usuario. */
export function ProfileInfoGrid({ items }: ProfileInfoGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label} className="flex items-center gap-3 border border-[var(--border-subtle)] p-4">
          <span className={`flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] ${item.iconClassName}`}>
            {item.icon}
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">{item.label}</p>
            <p className="truncate text-sm font-black text-[var(--text-primary)]">{item.value}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}
