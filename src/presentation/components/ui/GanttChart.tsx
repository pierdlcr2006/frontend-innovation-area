/**
 * GanttChart
 * 
 * Structural Approach: Continuous, Date-Based Timeline
 * 
 * - Calculates exact difference in days using date-fns between the minimum start date and maximum end date of all phases.
 * - Positions elements (today marker, phases, and milestones) using continuous percentage values (e.g. `left: getLeft(date)`).
 * - Ideal for day-level precision and tracking real calendar dates.
 * 
 * Difference from GridGanttChart:
 * - GanttChart represents a fluid/continuous calendar timeline based on actual timestamps.
 * - GridGanttChart uses a fixed column-based grid system (24 columns per semester, representing weeks/months) which elements snap to.
 */
import { useRef, useMemo } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { cn } from '@shared/utils';
import type { SchedulePhase } from '@presentation/mocks/mockData';
import { format, differenceInDays, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface GanttChartProps {
  phases: SchedulePhase[];
}

export function GanttChart({ phases }: GanttChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const today = new Date();

  // Calculate chart boundaries
  const { start, end, totalDays } = useMemo(() => {
    const allMilestones = phases.flatMap(p => p.milestones);
    const dates = [
      ...phases.map(p => parseISO(p.startDate)),
      ...phases.map(p => parseISO(p.endDate)),
      ...allMilestones.map(m => parseISO(m.date))
    ];
    
    if (dates.length === 0) {
      return { start: new Date(), end: new Date(), totalDays: 1 };
    }

    const s = new Date(Math.min(...dates.map(d => d.getTime())));
    const e = new Date(Math.max(...dates.map(d => d.getTime())));
    
    // Add some padding (5 days)
    const paddedStart = new Date(s);
    paddedStart.setDate(s.getDate() - 5);
    const paddedEnd = new Date(e);
    paddedEnd.setDate(e.getDate() + 5);

    return {
      start: paddedStart,
      end: paddedEnd,
      totalDays: Math.max(1, differenceInDays(paddedEnd, paddedStart))
    };
  }, [phases]);

  const getLeft = (dateStr: string) => {
    const d = parseISO(dateStr);
    const diff = differenceInDays(d, start);
    return (diff / totalDays) * 100;
  };

  const getWidth = (startStr: string, endStr: string) => {
    const s = parseISO(startStr);
    const e = parseISO(endStr);
    const diff = differenceInDays(e, s);
    return Math.max(2, (diff / totalDays) * 100);
  };

  const todayPos = (differenceInDays(today, start) / totalDays) * 100;

  useGSAP(() => {
    gsap.from('.gantt-phase', {
      width: 0,
      opacity: 0,
      duration: 1,
      stagger: 0.2,
      ease: 'power3.out'
    });
    gsap.from('.gantt-milestone', {
      scale: 0,
      opacity: 0,
      duration: 0.5,
      delay: 0.8,
      stagger: 0.1,
      ease: 'back.out(1.7)'
    });
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="relative w-full bg-white rounded-[2rem] border border-slate-100 p-8 shadow-xl shadow-slate-200/40 overflow-hidden">
      
      {/* Time Legend */}
      <div className="flex justify-between mb-8 border-b border-slate-50 pb-4">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Inicio del Proyecto</span>
          <span className="text-sm font-bold text-[var(--text-primary)]">{format(start, 'dd MMM', { locale: es })}</span>
        </div>
        <div className="flex flex-col text-right">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cierre Estimado</span>
          <span className="text-sm font-bold text-[var(--text-primary)]">{format(end, 'dd MMM', { locale: es })}</span>
        </div>
      </div>

      <div className="relative h-[300px] mt-10">
        {/* Today Line */}
        {todayPos > 0 && todayPos < 100 && (
          <div 
            className="absolute top-0 bottom-0 w-px bg-red-400 z-20 pointer-events-none"
            style={{ left: `${todayPos}%` }}
          >
            <div className="absolute top-[-24px] left-1/2 -translate-x-1/2 bg-red-500 text-white text-[9px] font-black px-2 py-1 rounded-full uppercase tracking-tighter shadow-lg shadow-red-200">
              Hoy
            </div>
          </div>
        )}

        {/* Phases and Milestones */}
        <div className="flex flex-col gap-12">
          {phases.map((phase) => (
            <div key={phase.id} className="relative group h-10">
              {/* Phase Bar */}
              <div 
                className="gantt-phase absolute h-10 rounded-2xl z-10 transition-all duration-300 group-hover:scale-[1.01] shadow-lg flex items-center px-4"
                style={{ 
                  left: `${getLeft(phase.startDate)}%`, 
                  width: `${getWidth(phase.startDate, phase.endDate)}%`,
                  backgroundColor: phase.color,
                  boxShadow: `0 8px 20px -6px ${phase.color}40`
                }}
              >
                <span className="text-white text-[10px] font-black uppercase tracking-wider truncate">
                  {phase.title}
                </span>
              </div>

              {/* Milestones for this phase */}
              {phase.milestones.map((m) => (
                <div 
                  key={m.id}
                  className="gantt-milestone absolute top-1/2 -translate-y-1/2 z-20 group/ms"
                  style={{ left: `${getLeft(m.date)}%` }}
                >
                  <div className={cn(
                    "w-4 h-4 rotate-45 border-2 border-white shadow-md transition-all duration-300 group-hover/ms:scale-125 cursor-help",
                    m.status === 'completed' ? "bg-emerald-500" :
                    m.status === 'review' ? "bg-amber-500" :
                    m.status === 'delayed' ? "bg-red-500" : "bg-slate-300"
                  )} />
                  
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 opacity-0 group-hover/ms:opacity-100 transition-all duration-300 pointer-events-none z-30 translate-y-2 group-hover/ms:translate-y-0">
                    <div className="bg-[var(--text-primary)] text-white p-3 rounded-xl shadow-2xl min-w-[160px] border border-white/10">
                      <p className="text-[10px] font-black uppercase tracking-widest mb-1">{m.title}</p>
                      <p className="text-[9px] text-slate-300">{format(parseISO(m.date), 'dd MMMM', { locale: es })}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Background Grid Lines */}
        <div className="absolute inset-0 flex justify-between pointer-events-none opacity-[0.03]">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="w-px h-full bg-slate-900" />
          ))}
        </div>
      </div>
    </div>
  );
}
