import { FolderOpen, FileText, ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Card } from '../ui/Card.tsx';
import { cn } from '../../lib/utils.ts';

export interface Deliverable {
  id: string;
  title: string;
  info: string;
  status: 'delivered' | 'pending' | 'upcoming';
}

interface ProjectDeliverablesListProps {
  deliverables: Deliverable[];
}

export function ProjectDeliverablesList({ deliverables }: ProjectDeliverablesListProps) {
  const { id: projectId } = useParams<{ id: string }>();
  const completedCount = deliverables.filter(d => d.status === 'delivered').length;

  return (
    <Card className="p-0 border-[var(--border-subtle)] shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-[var(--color-brand-500)]">
          <FolderOpen size={22} />
          <h3 className="font-bold text-base sm:text-lg text-[var(--text-primary)]">Entregables del proyecto</h3>
        </div>
        <span className="text-[10px] font-bold text-[var(--text-primary)] tracking-wider">
          {completedCount} / {deliverables.length} COMPLETADOS
        </span>
      </div>
      
      <div className="divide-y divide-[var(--border-subtle)]">
        {deliverables.map((item) => (
          <Link 
            key={item.id} 
            to={`/projects/${projectId}/deliverables/${item.id}`}
            className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group hover:bg-[var(--surface-subtle)] transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3 sm:gap-6">
              <div className={cn(
                "w-1 h-12 rounded-full",
                item.status === 'delivered' ? "bg-[var(--color-success)]" : "bg-[var(--border-strong)]"
              )} />
              <div className="p-3 bg-[var(--surface-subtle)] rounded-xl text-[var(--text-muted)] group-hover:text-[var(--color-brand-500)] group-hover:bg-[var(--color-brand-100)]/40 transition-all">
                <FileText size={24} />
              </div>
              <div>
                <h4 className="font-bold text-[var(--text-primary)] mb-1 group-hover:text-[var(--color-brand-500)] transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-[var(--text-muted)] font-medium">
                  {item.info}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {item.status === 'delivered' ? (
                <div className="px-3 py-1 rounded-full bg-[var(--color-success-bg)] text-[var(--color-success)] text-[10px] font-bold border border-[var(--color-success)]/20">
                  Entregado
                </div>
              ) : (
                <div className="p-2 rounded-lg bg-[var(--surface-subtle)] text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight size={18} />
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </Card>
  );
}
