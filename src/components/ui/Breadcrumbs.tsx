import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils.ts';

interface BreadcrumbItem {
  label: string;
  href?: string;
  active?: boolean;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav className={cn("flex items-center gap-2", className)} aria-label="Breadcrumb">
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          {index > 0 && (
            <ChevronRight size={14} className="text-slate-300" />
          )}
          
          {item.active ? (
            <span 
              className="text-sm font-bold uppercase tracking-widest text-[var(--text-primary)] border-b-2 border-[var(--color-brand-500)] pb-0.5"
              style={{ color: 'var(--text-primary)' }}
            >
              {item.label}
            </span>
          ) : (
            <Link
              to={item.href || '#'}
              className="text-sm font-bold uppercase tracking-widest text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              style={{ color: 'var(--text-primary)' }}
            >
              {item.label}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}
