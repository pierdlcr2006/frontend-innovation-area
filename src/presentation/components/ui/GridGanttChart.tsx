/**
 * GridGanttChart
 * 
 * Structural Approach: Discrete, Week-Based Semester Grid
 * 
 * - Divides the calendar into semesters (6 months each, 4 weeks per month, totaling 24 discrete columns per semester).
 * - Elements are represented as tasks that occupy a discrete column span (e.g. `gridColumnStart`, `gridColumnEnd`) instead of calendar dates.
 * - Ideal for semester-level planning and visual alignment of academic cycles.
 * 
 * Difference from GanttChart:
 * - GridGanttChart aligns activities into fixed columns corresponding to academic weeks and months.
 * - GanttChart represents a fluid/continuous date scale that places items dynamically using percentage-based calculations.
 */
import { useRef, useMemo } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import type { SchedulePhase } from '@presentation/mocks/mockData';
import { cn } from '@shared/utils';

interface GridGanttChartProps {
  phases: SchedulePhase[];
  projectId: string; // Used as key to trigger re-animation
}

const SEMESTERS = [
  {
    months: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio'],
    startIndex: 0
  },
  {
    months: ['Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    startIndex: 24 // 6 months * 4 weeks
  }
];

const WEEKS_PER_MONTH = 4;

export function GridGanttChart({ phases, projectId }: GridGanttChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Estabilizamos las tareas para que no cambien en cada render
  const allTasks = useMemo(() => phases.flatMap(phase => 
    phase.milestones.map(m => ({
      id: m.id,
      title: m.title,
      color: phase.color,
      // Simulamos la posición en el grid de forma consistente por projectId
      startWeek: Math.floor(Math.random() * 40), 
      duration: Math.floor(Math.random() * 4) + 3
    }))
  ).sort((a, b) => a.startWeek - b.startWeek), [phases, projectId]);

  // Divide tasks into two groups based on start week
  const firstSemesterTasks = allTasks.filter(t => t.startWeek < 24);
  const secondSemesterTasks = allTasks.filter(t => t.startWeek >= 24);

  useGSAP(() => {
    if (!containerRef.current) return;

    const tl = gsap.timeline();
    
    // Animate tasks column
    tl.from('.gantt-task-row', {
      x: -20,
      opacity: 0,
      duration: 0.4,
      stagger: 0.05,
      ease: 'power2.out',
      clearProps: 'opacity,x'
    });

    // Animate active grid blocks
    tl.from('.gantt-block-active', {
      scale: 0,
      opacity: 0,
      duration: 0.6,
      stagger: {
        each: 0.015,
        from: 'start',
        grid: 'auto'
      },
      ease: 'back.out(1.5)',
      clearProps: 'opacity,scale,transform'
    }, '-=0.2');

  }, { scope: containerRef, dependencies: [projectId] });

  const renderSemester = (semesterTasks: typeof allTasks, semester: typeof SEMESTERS[0]) => (
    <div className="flex flex-col gap-2">
      
      {/* Header: Months */}
      <div className="flex">
        <div className="w-48 shrink-0" /> {/* Spacer for task names */}
        <div className="flex-1 flex gap-2">
          {semester.months.map((month) => (
            <div 
              key={month} 
              className="flex-1 min-w-[60px] bg-[var(--color-brand-500)] text-white text-[10px] font-bold tracking-widest uppercase text-center py-2 rounded shadow-sm"
            >
              {month}
            </div>
          ))}
        </div>
      </div>

      {/* Grid Body */}
      <div className="flex flex-col gap-3 mt-1">
        {semesterTasks.map((task) => (
          <div key={`${projectId}-${task.id}`} className="gantt-task-row flex items-center group">
            
            {/* Task Label */}
            <div className="w-48 shrink-0 pr-4">
              <div className="border-2 border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[var(--text-primary)] truncate text-center transition-colors group-hover:border-[var(--color-brand-300)] rounded-sm">
                {task.title.length > 20 ? task.title.substring(0, 20) + '...' : task.title}
              </div>
            </div>

            {/* Grid Cells */}
            <div className="flex-1 flex gap-2 items-center">
              {semester.months.map((month, mIndex) => (
                <div key={month} className="flex-1 flex gap-1">
                  {Array.from({ length: WEEKS_PER_MONTH }).map((_, wIndex) => {
                    const currentAbsoluteWeek = semester.startIndex + (mIndex * WEEKS_PER_MONTH) + wIndex;
                    const isActive = currentAbsoluteWeek >= task.startWeek && currentAbsoluteWeek < task.startWeek + task.duration;

                    return (
                      <div 
                        key={wIndex} 
                        className={cn(
                          "flex-1 h-6 rounded-[2px]",
                          isActive 
                            ? "gantt-block-active shadow-sm" 
                            : "bg-slate-100 transition-colors duration-300"
                        )}
                        style={{
                          backgroundColor: isActive ? task.color : undefined
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ))}

        {semesterTasks.length === 0 && (
          <div className="py-4 text-center text-slate-400 text-sm font-medium">
            No hay tareas programadas para este semestre.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className="w-full overflow-x-auto custom-scrollbar pb-6 flex flex-col gap-10">
      <div className="min-w-[800px] flex flex-col gap-10">
        {renderSemester(firstSemesterTasks, SEMESTERS[0])}
        {renderSemester(secondSemesterTasks, SEMESTERS[1])}
      </div>
    </div>
  );
}
