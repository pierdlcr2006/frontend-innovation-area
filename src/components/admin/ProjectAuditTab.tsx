
import { 
  History 
} from 'lucide-react';
import type { 
  ProjectTimelineEvent 
} from '../../features/admin/types';

interface ProjectAuditTabProps {
  timeline: ProjectTimelineEvent[];
  formatDate: (value: string | null | undefined) => string;
}

export function ProjectAuditTab({
  timeline,
  formatDate
}: ProjectAuditTabProps) {
  return (
    <div className="space-y-5 animate-in fade-in-0 slide-in-from-bottom-3 duration-300">
      <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] pb-1 flex items-center gap-1.5">
        <History size={14} /> Bitácora de Auditoría del Sistema
      </h3>
      
      <div className="space-y-4 border-l-2 border-dashed border-[var(--border-default)] ml-4 pl-6 relative">
        {timeline && timeline.length > 0 ? (
          timeline.map((event) => (
            <div key={event.id} className="relative space-y-1">
              {/* Event node marker */}
              <span className="absolute -left-[31px] top-1 bg-[var(--surface-base)] border border-[var(--border-strong)] h-[10px] w-[10px] rounded-full" />
              
              <div className="flex items-baseline justify-between text-xs gap-4">
                <h4 className="font-black text-[var(--text-primary)] flex items-center gap-2">
                  <span className="bg-[var(--surface-subtle)] border border-[var(--border-default)] px-1.5 py-0.5 rounded text-[8px] font-mono tracking-wider text-[var(--text-muted)]">
                    {event.eventType}
                  </span>
                  {event.eventDescription}
                </h4>
                <span className="text-[10px] text-[var(--text-muted)] whitespace-nowrap">{formatDate(event.createdAt)}</span>
              </div>
              <p className="text-[10px] text-[var(--text-muted)]">
                Realizado por: <span className="font-bold">{event.triggeredByName}</span>
              </p>
            </div>
          ))
        ) : (
          <p className="text-xs text-[var(--text-muted)] italic py-2 -ml-2">Sin eventos históricos registrados.</p>
        )}
      </div>
    </div>
  );
}
