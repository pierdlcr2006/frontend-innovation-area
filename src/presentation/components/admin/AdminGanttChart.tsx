import { useMemo } from 'react';
import { format, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { ClipboardCheck, Calendar, Plus, PanelRight } from 'lucide-react';
import { Gantt, Willow } from "@svar-ui/react-gantt";
import "@svar-ui/react-gantt/all.css";
import type { AdminProjectStage } from '@domain';

// Stage-type task types — static labels (label function is not supported by ITaskType)
const taskTypes = [
  { id: "stage-0", label: "Etapa" },
  { id: "stage-1", label: "Etapa" },
  { id: "stage-2", label: "Etapa" },
  { id: "stage-3", label: "Etapa" },
  { id: "stage-4", label: "Etapa" },
];


interface AdminGanttChartProps {
  stages: AdminProjectStage[];
  projectId: string;
  projectName: string;
  projectStartDate?: string | null;
  projectEndDate?: string | null;
  onAddStageClick: () => void;
  isLoading?: boolean;
  isSidebarVisible?: boolean;
  onToggleSidebar?: () => void;
  onOpenFollowUp?: () => void;
}

// Safe Date parser — handles ISO strings, Date objects and invalid values
const parseSafeDate = (dateStr?: any): Date => {
  if (!dateStr) return new Date();
  if (dateStr instanceof Date) {
    return isValid(dateStr) ? dateStr : new Date();
  }
  const str = String(dateStr).trim();
  if (!str || str === 'string' || str === 'undefined' || str === 'null') {
    return new Date();
  }
  try {
    const parsed = new Date(str);
    if (isValid(parsed) && !isNaN(parsed.getTime())) return parsed;
  } catch (e) {}
  return new Date();
};

export function AdminGanttChart({
  stages = [],
  projectName,
  projectStartDate,
  projectEndDate,
  onAddStageClick,
  isLoading = false,
  isSidebarVisible = true,
  onToggleSidebar,
  onOpenFollowUp
}: AdminGanttChartProps) {

  // 1. Format the project's official dates range for the header
  const dateRangeLabel = useMemo(() => {
    const start = projectStartDate ? parseSafeDate(projectStartDate) : null;
    const end = projectEndDate ? parseSafeDate(projectEndDate) : null;
    
    const formatMonth = (d: Date) => format(d, "MMM yyyy", { locale: es });

    if (start && end && isValid(start) && isValid(end)) {
      return `${formatMonth(start)} - ${formatMonth(end)}`;
    }
    return 'Sin fechas';
  }, [projectStartDate, projectEndDate]);

  // 2. Compute the visible timeline range from the project's real dates
  const ganttStart = useMemo(() => {
    if (projectStartDate) {
      const d = parseSafeDate(projectStartDate);
      // Start at first day of the project's start month
      return new Date(d.getFullYear(), d.getMonth(), 1);
    }
    // Fallback: first day of the earliest stage
    const safeStages = Array.isArray(stages) ? stages : [];
    if (safeStages.length > 0) {
      const dates = safeStages.map(s => parseSafeDate(s.startDate).getTime());
      const earliest = new Date(Math.min(...dates));
      return new Date(earliest.getFullYear(), earliest.getMonth(), 1);
    }
    return new Date(new Date().getFullYear(), 0, 1);
  }, [projectStartDate, stages]);

  const ganttEnd = useMemo(() => {
    if (projectEndDate) {
      const d = parseSafeDate(projectEndDate);
      // End at last day of the project's end month
      return new Date(d.getFullYear(), d.getMonth() + 1, 0);
    }
    // Fallback: last day of the latest stage
    const safeStages = Array.isArray(stages) ? stages : [];
    if (safeStages.length > 0) {
      const dates = safeStages.map(s => parseSafeDate(s.endDate).getTime());
      const latest = new Date(Math.max(...dates));
      return new Date(latest.getFullYear(), latest.getMonth() + 1, 0);
    }
    const now = new Date();
    return new Date(now.getFullYear(), 11, 31);
  }, [projectEndDate, stages]);

  // 3. Generate flat list of stage-only tasks for SVAR Gantt
  const tasks = useMemo(() => {
    const safeStages = Array.isArray(stages) ? stages : [];

    return [...safeStages]
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((stage, idx) => {
        const stageStart = parseSafeDate(stage.startDate);
        const stageEnd = parseSafeDate(stage.endDate);
        const durationMs = Math.max(0, stageEnd.getTime() - stageStart.getTime());
        const durationDays = Math.max(1, Math.ceil(durationMs / (1000 * 60 * 60 * 24)));

        // Date range string shown ON the bar via the 'text' field
        let dateLabel = '';
        try {
          const s = isValid(stageStart) ? format(stageStart, 'd MMM', { locale: es }) : '';
          const e = isValid(stageEnd) ? format(stageEnd, 'd MMM yyyy', { locale: es }) : '';
          dateLabel = s && e ? `${s} – ${e}` : s || e;
        } catch { /* keep empty */ }

        return {
          id: stage.id,
          text: dateLabel,       // shown INSIDE the bar
          name: stage.name,      // used by the sidebar column template
          start: stageStart,
          end: stageEnd,
          duration: durationDays,
          type: `stage-${idx % 5}`,
        };
      });
  }, [stages]);

  // 4. Sidebar columns: stage name + date range
  const columns = useMemo(() => [
    {
      id: 'name',           // value = task.name (stage name)
      header: 'Etapa',
      width: 180,
      template: (value: any) => value || ''
    },
    {
      id: 'text',           // value = task.text (date range string)
      header: 'Período',
      width: 160,
      template: (value: any) => value || ''
    }
  ], []);




  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 p-8 bg-[var(--surface-base)] w-full h-full animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        <div className="h-6 bg-slate-200 rounded w-1/4" />
        <div className="space-y-4 mt-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-4 items-center">
              <div className="h-10 bg-slate-200 rounded w-1/4" />
              <div className="h-8 bg-slate-100 rounded flex-1" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-[var(--surface-base)] w-full h-full overflow-hidden">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[var(--border-subtle)] p-6 gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-black text-[var(--text-primary)]">
            Gantt del proyecto
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-1 truncate max-w-md font-medium">
            {projectName}
          </p>
        </div>
        <div className="flex items-center gap-3 self-end sm:self-auto">
          {/* Scale Dropdown selector */}
          <div className="flex items-center gap-2 bg-[var(--surface-subtle)] border border-[var(--border-default)] rounded-full px-4 py-2 text-xs font-semibold text-[var(--text-secondary)]">
            <Calendar size={14} className="text-[var(--color-brand-700)]" />
            <span>Meses</span>
          </div>

          {/* Date range display */}
          <div className="bg-[var(--surface-subtle)] border border-[var(--border-default)] rounded-full px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] capitalize">
            {dateRangeLabel}
          </div>

          {onOpenFollowUp && (
            <button
              type="button"
              onClick={onOpenFollowUp}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-default)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)]"
              title="Seguimiento de mentoría e hitos"
            >
              <ClipboardCheck size={15} aria-hidden="true" /> Seguimiento
            </button>
          )}

          {/* More options button */}
          <button 
            type="button" 
            onClick={onAddStageClick}
            data-tour="admin.roadmap.add-stage"
            className="p-2 border border-[var(--border-default)] hover:bg-[var(--surface-subtle)] rounded-full text-[var(--text-secondary)] transition-colors"
            title="Añadir etapa"
          >
            <Plus size={16} />
          </button>

          {/* Toggle sidebar button */}
          {onToggleSidebar && (
            <button 
              type="button" 
              onClick={onToggleSidebar}
              className="p-2 border border-[var(--border-default)] hover:bg-[var(--surface-subtle)] rounded-full text-[var(--text-secondary)] transition-colors hidden lg:flex items-center justify-center"
              title={isSidebarVisible ? "Ocultar proyectos" : "Mostrar proyectos"}
            >
              <PanelRight size={16} className={isSidebarVisible ? "text-[var(--color-brand-700)]" : ""} />
            </button>
          )}
        </div>
      </div>

      {stages.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="w-16 h-16 rounded-full bg-[var(--color-accent-400)]/10 flex items-center justify-center text-[var(--color-accent-500)] mb-4">
            <Calendar size={32} />
          </div>
          <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">
            Este proyecto no tiene una hoja de ruta configurada
          </h3>
          <p className="text-xs text-[var(--text-muted)] max-w-sm mb-6">
            Para ver el Gantt interactivo del proyecto, añade su primera etapa estableciendo fechas de inicio y fin.
          </p>
          <button
            type="button"
            onClick={onAddStageClick}
            className="bg-[var(--color-brand-700)] hover:bg-[var(--color-brand-800)] text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-full shadow-[var(--shadow-card)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Crear Hoja de Ruta
          </button>
        </div>
      ) : (
        /* 2. SVAR Gantt Layout Area */
        <div className="flex-1 min-h-0 w-full cdi-gantt-container relative" data-tour="admin.roadmap.gantt-chart">
          <Willow>
            <Gantt
              tasks={tasks}
              columns={columns}
              taskTypes={taskTypes}
              start={ganttStart}
              end={ganttEnd}
              scales={[
                {
                  unit: "month",
                  step: 1,
                  format: (date: Date) => format(date, "MMM yyyy", { locale: es })
                }
              ]}
            />
          </Willow>

          <style>{`
            /* ─────────────────────────────────────────────────────────────
               CDI × SVAR React Gantt — Visual theme overrides only.
               IMPORTANT: We do NOT override flex/height on SVAR internal
               elements (.wx-gantt, .wx-gantt-layout, etc.) because SVAR
               manages its own internal layout and scroll. Touching those
               breaks the vertical scroll for rows.
            ───────────────────────────────────────────────────────────── */

            /* 1. Outer container: fill parent, delegate internal scroll to SVAR */
            .cdi-gantt-container {
              --wx-gantt-row-height: 48px;
              --wx-gantt-header-height: 48px;
              --wx-gantt-grid-line-color: var(--border-subtle);
              --wx-gantt-border-color: var(--border-default);
              --wx-gantt-table-header-background: var(--surface-subtle);
              --wx-gantt-table-header-color: var(--text-muted);
              --wx-gantt-table-row-hover: rgba(30, 39, 63, 0.03);
              --wx-gantt-table-row-selected: var(--color-brand-50);
              font-family: var(--font-display), sans-serif;
              width: 100%;
              height: 100%;
            }

            /* 2. Willow wrapper — must fill the container */
            .cdi-gantt-container > div {
              width: 100%;
              height: 100%;
            }

            /* 3. Header / scale row: visual only */
            .cdi-gantt-container .wx-header,
            .cdi-gantt-container .wx-scale {
              font-size: 10px;
              font-weight: 900;
              text-transform: uppercase;
              letter-spacing: 0.15em;
              border-bottom: 1.5px solid var(--border-default) !important;
              background-color: var(--surface-subtle) !important;
              color: var(--text-muted) !important;
            }

            /* 4. Grid cells */
            .cdi-gantt-container .wx-cell {
              border-right: 1px solid var(--border-subtle);
              display: flex;
              align-items: center;
              font-family: var(--font-display), sans-serif;
              font-size: 13px;
              color: var(--text-primary);
            }

            /* 5. Row borders */
            .cdi-gantt-container .wx-row {
              border-bottom: 1px solid var(--border-subtle);
            }

            /* 6. Task bar base */
            .cdi-gantt-container .wx-bar {
              border-radius: var(--radius-sm) !important;
              height: 24px !important;
              margin-top: 12px !important;
              box-shadow: var(--shadow-xs);
              font-size: 10px;
              font-weight: 900;
            }

            /* 7. Hide the floating progress pill ("0" label) — real SVAR class names */
            .cdi-gantt-container .wx-progress-wrapper,
            .cdi-gantt-container .wx-progress-percent {
              display: none !important;
            }

            /* ── Stage colors (parent bars) ── */
            .cdi-gantt-container .wx-bar.wx-stage-0,
            .cdi-gantt-container .wx-bar.stage-0 {
              background-color: #3b82f6 !important;
              border: 1.5px solid #2563eb !important;
              color: #ffffff !important;
            }
            .cdi-gantt-container .wx-bar.wx-stage-0 .wx-progress-percent,
            .cdi-gantt-container .wx-bar.stage-0 .wx-progress-percent {
              background-color: #2563eb !important;
            }

            .cdi-gantt-container .wx-bar.wx-stage-1,
            .cdi-gantt-container .wx-bar.stage-1 {
              background-color: #f59e0b !important;
              border: 1.5px solid #d97706 !important;
              color: #ffffff !important;
            }
            .cdi-gantt-container .wx-bar.wx-stage-1 .wx-progress-percent,
            .cdi-gantt-container .wx-bar.stage-1 .wx-progress-percent {
              background-color: #d97706 !important;
            }

            .cdi-gantt-container .wx-bar.wx-stage-2,
            .cdi-gantt-container .wx-bar.stage-2 {
              background-color: #8b5cf6 !important;
              border: 1.5px solid #7c3aed !important;
              color: #ffffff !important;
            }
            .cdi-gantt-container .wx-bar.wx-stage-2 .wx-progress-percent,
            .cdi-gantt-container .wx-bar.stage-2 .wx-progress-percent {
              background-color: #7c3aed !important;
            }

            .cdi-gantt-container .wx-bar.wx-stage-3,
            .cdi-gantt-container .wx-bar.stage-3 {
              background-color: #10b981 !important;
              border: 1.5px solid #059669 !important;
              color: #ffffff !important;
            }
            .cdi-gantt-container .wx-bar.wx-stage-3 .wx-progress-percent,
            .cdi-gantt-container .wx-bar.stage-3 .wx-progress-percent {
              background-color: #059669 !important;
            }

            .cdi-gantt-container .wx-bar.wx-stage-4,
            .cdi-gantt-container .wx-bar.stage-4 {
              background-color: #94a3b8 !important;
              border: 1.5px solid #475569 !important;
              color: #ffffff !important;
            }
            .cdi-gantt-container .wx-bar.wx-stage-4 .wx-progress-percent,
            .cdi-gantt-container .wx-bar.stage-4 .wx-progress-percent {
              background-color: #475569 !important;
            }
          `}</style>
        </div>
      )}
    </div>
  );
}
