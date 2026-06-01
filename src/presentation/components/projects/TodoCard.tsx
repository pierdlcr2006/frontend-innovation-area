import { ClipboardCheck } from 'lucide-react';
import { Card } from '../ui/Card';
import type { DeliverableDetail } from '@presentation/mocks/mockData';

interface TodoCardProps {
  deliverables: DeliverableDetail[];
}

export function TodoCard({ deliverables }: TodoCardProps) {
  const pendingTasks = deliverables.filter(d => d.status === 'pending');

  return (
    <Card className="p-6 bg-[var(--surface-base)] border-[var(--border-subtle)] shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <ClipboardCheck size={20} style={{ color: 'var(--icon-default-color)' }} />
          <h3 className="font-bold text-[var(--text-primary)]">Por hacer</h3>
        </div>
        <span 
          className="w-5 h-5 text-[var(--text-inverse)] text-[10px] font-bold flex items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--icon-default-color)' }}
        >
          {pendingTasks.length}
        </span>
      </div>
      
      <div className="flex flex-col gap-5">
        {pendingTasks.length > 0 ? (
          pendingTasks.map(task => (
            <div key={task.id} className="flex gap-3 group cursor-pointer">
              <div className="w-1.5 h-1.5 rounded-full mt-2 shrink-0 bg-[var(--color-warning)]" />
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)] leading-tight group-hover:text-[var(--text-hover)]">
                  {task.title}
                </p>
                <p className="text-[10px] text-[var(--text-muted)] font-medium mt-1">
                  {task.info}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-xs text-[var(--text-muted)] text-center py-4">No hay tareas pendientes</p>
        )}
      </div>
    </Card>
  );
}
