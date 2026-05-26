import React from 'react';
import { 
  Activity, 
  Plus 
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import type { 
  AdminProjectStage 
} from '../../features/admin/types';

interface ProjectRoadmapTabProps {
  stages: AdminProjectStage[];
  stagePending: boolean;
  stageName: string;
  setStageName: (val: string) => void;
  stageDesc: string;
  setStageDesc: (val: string) => void;
  stageOrder: string;
  setStageOrder: (val: string) => void;
  handleAddStage: (e: React.FormEvent) => Promise<void>;
  formatDate: (value: string | null | undefined) => string;
}

export function ProjectRoadmapTab({
  stages,
  stagePending,
  stageName,
  setStageName,
  stageDesc,
  setStageDesc,
  stageOrder,
  setStageOrder,
  handleAddStage,
  formatDate
}: ProjectRoadmapTabProps) {
  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-3 duration-300">
      {/* Row 1: Stage Timeline */}
      <div className="bg-[var(--surface-subtle)]/40 border border-[var(--border-subtle)] rounded-[var(--radius-lg)] p-6 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2.5 flex items-center gap-1.5">
          <Activity size={14} /> Fases del Cronograma
        </h3>
        
        <div className="space-y-4 border-l-2 border-[var(--border-default)] ml-4 pl-6 relative">
          {stages && stages.length > 0 ? (
            stages.map((stage) => (
              <div key={stage.id} className="relative space-y-1 py-1">
                {/* Milestone node marker */}
                <span className="absolute -left-[32px] top-1.5 bg-[var(--surface-base)] border-2 border-[var(--color-brand-500)] h-[12px] w-[12px] rounded-full flex items-center justify-center">
                  {stage.completed && <span className="h-1.5 w-1.5 bg-[var(--color-brand-500)] rounded-full" />}
                </span>
                
                <div className="flex justify-between items-start gap-4">
                  <h4 className="text-xs font-black text-[var(--text-primary)] flex items-center gap-2">
                    {stage.orderIndex}. {stage.name}
                    {stage.completed && (
                      <Badge variant="success" className="text-[9px] py-0 px-1 font-bold">Completado</Badge>
                    )}
                  </h4>
                  <span className="text-[10px] text-[var(--text-muted)] font-semibold whitespace-nowrap">
                    {formatDate(stage.startDate || '')} - {formatDate(stage.endDate || '')}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{stage.description || 'Sin descripción adicional.'}</p>
              </div>
            ))
          ) : (
            <p className="text-xs text-[var(--text-muted)] italic py-2 -ml-2">Sin etapas de cronograma programadas.</p>
          )}
        </div>
      </div>

      {/* Row 2: Add Stage Form */}
      <div className="bg-[var(--surface-subtle)]/40 border border-[var(--border-subtle)] rounded-[var(--radius-lg)] p-6 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2.5 flex items-center gap-1.5">
          <Plus size={14} /> Agregar Nueva Etapa
        </h3>
        
        <form onSubmit={handleAddStage} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end">
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">Nombre de la etapa</label>
              <Input
                placeholder="Ej: Pruebas de integración"
                value={stageName}
                onChange={(e) => setStageName(e.target.value)}
                className="text-xs h-9 border-[var(--border-default)] bg-[var(--surface-base)]"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">Orden de ejecución</label>
              <Input
                type="number"
                placeholder="Ej: 5"
                value={stageOrder}
                onChange={(e) => setStageOrder(e.target.value)}
                className="text-xs h-9 border-[var(--border-default)] bg-[var(--surface-base)]"
                required
              />
            </div>
            <Button type="submit" variant="navy" size="sm" disabled={stagePending} className="h-9 text-xs w-full">
              Registrar Etapa
            </Button>
          </div>
          
          <div className="space-y-1.5">
            <label className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">Descripción (opcional)</label>
            <Textarea
              placeholder="Detalles de entregables esperados..."
              value={stageDesc}
              onChange={(e) => setStageDesc(e.target.value)}
              className="text-xs min-h-[60px] border-[var(--border-default)] bg-[var(--surface-base)]"
            />
          </div>
        </form>
      </div>
    </div>
  );
}
