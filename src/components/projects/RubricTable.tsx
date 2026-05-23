import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsapConfig';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import type { RubricCriterion } from '../../lib/mockData';
import { cn } from '../../lib/utils';

interface RubricTableProps {
  milestone: string;
  rubric: RubricCriterion[];
  totalScore: number;
}

export function RubricTable({ milestone, rubric, totalScore }: RubricTableProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from('.rubric-header', { opacity: 0, y: -20, duration: 0.5, ease: 'power2.out' });
    gsap.from('.rubric-row', { opacity: 0, x: -20, stagger: 0.05, duration: 0.4, ease: 'power2.out' });
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="flex flex-col gap-6">
      <Card className="p-0 overflow-hidden border-[var(--border-subtle)] shadow-xl">
        {/* Header Table */}
        <div className="rubric-header bg-[var(--text-primary)] p-6 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Rúbrica de Evaluación</span>
            <h2 className="text-xl font-black text-white mt-1">{milestone}</h2>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Puntaje Total</span>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-white">{totalScore}</span>
              <span className="text-sm font-bold text-slate-400">/ 20</span>
            </div>
          </div>
        </div>

        {/* Table Body */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest min-w-[250px]">Criterios de Evaluación</th>
                <th className="p-5 text-[10px] font-black text-emerald-500 uppercase tracking-widest text-center">Excelente</th>
                <th className="p-5 text-[10px] font-black text-blue-500 uppercase tracking-widest text-center">Bueno</th>
                <th className="p-5 text-[10px] font-black text-amber-500 uppercase tracking-widest text-center">R. Mejora</th>
                <th className="p-5 text-[10px] font-black text-rose-500 uppercase tracking-widest text-center">No Aceptable</th>
                <th className="p-5 text-[10px] font-black text-[var(--text-primary)] uppercase tracking-widest text-center">Puntaje</th>
              </tr>
            </thead>
            <tbody>
              {rubric.map((item) => (
                <tr key={item.id} className="rubric-row border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="p-5">
                    <p className="text-sm font-bold text-slate-700 leading-tight">{item.criterion}</p>
                    {item.feedback && <p className="text-[10px] text-slate-400 mt-1 italic">{item.feedback}</p>}
                  </td>
                  <td className="p-5 text-center">
                    <div className={cn(
                      "inline-flex items-center justify-center w-10 h-10 rounded-xl font-black text-xs transition-all",
                      item.score >= item.levels.excellent ? "bg-emerald-500 text-white shadow-lg shadow-emerald-100" : "bg-slate-100 text-slate-400"
                    )}>
                      {item.levels.excellent}
                    </div>
                  </td>
                  <td className="p-5 text-center">
                    <div className={cn(
                      "inline-flex items-center justify-center w-10 h-10 rounded-xl font-black text-xs transition-all",
                      item.score >= item.levels.good && item.score < item.levels.excellent ? "bg-blue-500 text-white shadow-lg shadow-blue-100" : "bg-slate-100 text-slate-400"
                    )}>
                      {item.levels.good}
                    </div>
                  </td>
                  <td className="p-5 text-center">
                    <div className={cn(
                      "inline-flex items-center justify-center w-10 h-10 rounded-xl font-black text-xs transition-all",
                      item.score >= item.levels.needsImprovement && item.score < item.levels.good ? "bg-amber-500 text-white shadow-lg shadow-amber-100" : "bg-slate-100 text-slate-400"
                    )}>
                      {item.levels.needsImprovement}
                    </div>
                  </td>
                  <td className="p-5 text-center">
                    <div className={cn(
                      "inline-flex items-center justify-center w-10 h-10 rounded-xl font-black text-xs transition-all",
                      item.score < item.levels.needsImprovement ? "bg-rose-500 text-white shadow-lg shadow-rose-100" : "bg-slate-100 text-slate-400"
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
              <tr className="bg-slate-50/50">
                <td colSpan={5} className="p-6 text-right">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-4">Total Acumulado</span>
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
