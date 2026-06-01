import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import type { RubricCriterion } from '@presentation/mocks/mockData';
import { cn } from '@shared/utils';

interface RubricTableProps {
  milestone: string;
  rubric: RubricCriterion[];
  totalScore: number;
}

export function RubricTable({ milestone, rubric, totalScore }: RubricTableProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.from('.rubric-header', { 
      opacity: 0, 
      y: prefersReducedMotion ? 0 : -20, 
      duration: prefersReducedMotion ? 0.05 : 0.5, 
      ease: 'power2.out' 
    });
    gsap.from('.rubric-row', { 
      opacity: 0, 
      x: prefersReducedMotion ? 0 : -20, 
      stagger: prefersReducedMotion ? 0 : 0.05, 
      duration: prefersReducedMotion ? 0.05 : 0.4, 
      ease: 'power2.out' 
    });
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="flex flex-col gap-6">
      <Card className="p-0 overflow-hidden border-[var(--border-subtle)] shadow-xl">
        {/* Header Table */}
        <div className="rubric-header bg-[var(--text-primary)] p-6 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-[var(--text-inverse)]/60 uppercase tracking-[0.2em]">Rúbrica de Evaluación</span>
            <h2 className="text-xl font-black text-[var(--text-inverse)] mt-1">{milestone}</h2>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black text-[var(--text-inverse)]/60 uppercase tracking-[0.2em]">Puntaje Total</span>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-[var(--text-inverse)]">{totalScore}</span>
              <span className="text-sm font-bold text-[var(--text-inverse)]/60">/ 20</span>
            </div>
          </div>
        </div>

        {/* Table Body */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--surface-subtle)] border-b border-[var(--border-subtle)]">
                <th className="p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest min-w-[250px]">Criterios de Evaluación</th>
                <th className="p-5 text-[10px] font-black text-[var(--color-success)] uppercase tracking-widest text-center">Excelente</th>
                <th className="p-5 text-[10px] font-black text-[var(--color-info)] uppercase tracking-widest text-center">Bueno</th>
                <th className="p-5 text-[10px] font-black text-[var(--color-warning)] uppercase tracking-widest text-center">R. Mejora</th>
                <th className="p-5 text-[10px] font-black text-[var(--color-danger)] uppercase tracking-widest text-center">No Aceptable</th>
                <th className="p-5 text-[10px] font-black text-[var(--text-primary)] uppercase tracking-widest text-center">Puntaje</th>
              </tr>
            </thead>
            <tbody>
              {rubric.map((item) => (
                <tr key={item.id} className="rubric-row border-b border-[var(--border-subtle)] hover:bg-[var(--surface-subtle)]/50 transition-colors">
                  <td className="p-5">
                    <p className="text-sm font-bold text-[var(--text-primary)] leading-tight">{item.criterion}</p>
                    {item.feedback && <p className="text-[10px] text-[var(--text-muted)] mt-1 italic">{item.feedback}</p>}
                  </td>
                  <td className="p-5 text-center">
                    <div className={cn(
                      "inline-flex items-center justify-center w-10 h-10 rounded-xl font-black text-xs transition-all",
                      item.score >= item.levels.excellent ? "bg-[var(--color-success)] text-[var(--text-inverse)] shadow-lg shadow-[var(--color-success)]/10" : "bg-[var(--surface-subtle)] text-[var(--text-muted)]"
                    )}>
                      {item.levels.excellent}
                    </div>
                  </td>
                  <td className="p-5 text-center">
                    <div className={cn(
                      "inline-flex items-center justify-center w-10 h-10 rounded-xl font-black text-xs transition-all",
                      item.score >= item.levels.good && item.score < item.levels.excellent ? "bg-[var(--color-info)] text-[var(--text-inverse)] shadow-lg shadow-[var(--color-info)]/10" : "bg-[var(--surface-subtle)] text-[var(--text-muted)]"
                    )}>
                      {item.levels.good}
                    </div>
                  </td>
                  <td className="p-5 text-center">
                    <div className={cn(
                      "inline-flex items-center justify-center w-10 h-10 rounded-xl font-black text-xs transition-all",
                      item.score >= item.levels.needsImprovement && item.score < item.levels.good ? "bg-[var(--color-warning)] text-[var(--text-inverse)] shadow-lg shadow-[var(--color-warning)]/10" : "bg-[var(--surface-subtle)] text-[var(--text-muted)]"
                    )}>
                      {item.levels.needsImprovement}
                    </div>
                  </td>
                  <td className="p-5 text-center">
                    <div className={cn(
                      "inline-flex items-center justify-center w-10 h-10 rounded-xl font-black text-xs transition-all",
                      item.score < item.levels.needsImprovement ? "bg-[var(--color-danger)] text-[var(--text-inverse)] shadow-lg shadow-[var(--color-danger)]/10" : "bg-[var(--surface-subtle)] text-[var(--text-muted)]"
                    )}>
                      {item.levels.unacceptable}
                    </div>
                  </td>
                  <td className="p-5 text-center">
                    <span className="text-lg font-black text-[var(--text-primary)]">{item.score}</span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[var(--surface-subtle)]/50">
                <td colSpan={5} className="p-6 text-right">
                  <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest mr-4">Total Acumulado</span>
                </td>
                <td className="p-6 text-center">
                  <Badge variant="success" className="text-lg h-10 px-4 rounded-xl font-black">
                    {totalScore}
                  </Badge>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
      
    </div>
  );
}
