import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils.ts';

interface BreadcrumbItem {
  label: string;
  href?: string;
  active?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav className={cn("flex items-center gap-3", className)} aria-label="Breadcrumb">
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          {index > 0 && (
            <ChevronRight size={14} className="text-[var(--text-muted)] opacity-50" />
          )}
          
          {item.active ? (
            <div 
              className="relative flex flex-col items-start cursor-default"
              onClick={item.onClick}
            >
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--text-primary)]">
                {item.label}
              </span>
              <div className="absolute -bottom-1 left-0 w-full h-[3px] bg-[var(--text-primary)] rounded-full" />
            </div>
          ) : (
            <Link
              to={item.href || '#'}
              onClick={item.onClick}
              className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all"
            >
              {item.label}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}
