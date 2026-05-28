import { CheckCircle2, MoreHorizontal, Circle } from 'lucide-react';
import { cn } from '../../lib/utils.ts';
import { useMediaQuery } from 'react-responsive';

export interface Milestone {
  id: string;
  label: string;
  date: string;
  status: 'completed' | 'current' | 'upcoming';
}

interface ProjectMilestoneTimelineProps {
  milestones: Milestone[];
}

export function ProjectMilestoneTimeline({ milestones }: ProjectMilestoneTimelineProps) {
  const prefersReducedMotion = useMediaQuery({ query: '(prefers-reduced-motion: reduce)' });

  return (
    <div className="bg-black/40 backdrop-blur-xl rounded-[20px] sm:rounded-[24px] border border-[var(--text-inverse)]/10 p-4 sm:p-6 md:p-8">
      <h3 className="text-[10px] font-bold tracking-[0.3em] text-[var(--text-inverse)]/40 uppercase text-center mb-8">
        CRONOGRAMA DE HITOS
      </h3>
      <div className="flex items-center justify-between relative px-1 sm:px-2 md:px-4 overflow-x-auto no-scrollbar gap-2 sm:gap-0">
        {/* Connection Line */}
        <div className="absolute top-4 left-10 right-10 h-[1px] bg-[var(--text-inverse)]/10 -z-10" />
        
        {milestones.map((milestone) => (
          <div key={milestone.id} className="milestone-item flex flex-col items-center gap-3 relative group cursor-pointer max-w-[80px] md:max-w-none">
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300",
              milestone.status === 'completed' && "bg-[var(--color-success)] text-[var(--text-inverse)] shadow-[0_0_15px_rgba(16,185,129,0.2)]",
              milestone.status === 'current' && "bg-[var(--color-warning)] text-[var(--text-inverse)] shadow-[0_0_15px_rgba(245,158,11,0.2)]",
              !prefersReducedMotion && milestone.status === 'current' && "animate-pulse",
              milestone.status === 'upcoming' && "bg-[var(--text-inverse)]/10 text-[var(--text-inverse)]/20 border border-[var(--text-inverse)]/20 group-hover:bg-[var(--text-inverse)]/20"
            )}>
              {milestone.status === 'completed' && <CheckCircle2 size={18} />}
              {milestone.status === 'current' && <MoreHorizontal size={18} />}
              {milestone.status === 'upcoming' && <Circle size={10} />}
            </div>
            <div className="text-center">
              <p className={cn(
                "text-[10px] md:text-[11px] font-bold transition-colors leading-tight",
                milestone.status === 'upcoming' ? "text-[var(--text-inverse)]/40" : 
                milestone.status === 'current' ? "text-[var(--color-warning)]" : "text-[var(--text-inverse)]"
              )}>
                {milestone.label}
              </p>
              <p className="text-[9px] font-medium text-[var(--text-inverse)]/30 mt-0.5">{milestone.date}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

