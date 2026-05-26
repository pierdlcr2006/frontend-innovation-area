import { useState } from 'react';
import { MapPin, FolderKanban, Trash2, Eye, Pencil } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ConfirmationModal } from '../ui/ConfirmationModal';
import { Skeleton } from '../ui/Skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/Select';
import { getInnovationLineLabel } from '../../lib/utils';
import type { AdminProjectSummary, PageResponse } from '../../features/admin/types';

interface AdminProjectsListProps {
  projects: AdminProjectSummary[];
  isLoading: boolean;
  isCompact: boolean;
  pageInfo: PageResponse<AdminProjectSummary>;
  onPageChange: (page: number) => void;
  onDelete?: (projectId: string) => Promise<void> | void;
  onStatusChange?: (projectId: string, status: string) => Promise<void> | void;
  onView?: (project: AdminProjectSummary) => void;
  onEdit?: (project: AdminProjectSummary) => void;
  isMutating?: boolean;
}

const projectStatusOptions = [
  { value: 'DRAFT', label: 'Borrador' },
  { value: 'SUBMITTED', label: 'Presentado' },
  { value: 'IN_REVIEW', label: 'En revisión' },
  { value: 'APPROVED', label: 'Aprobado' },
  { value: 'REJECTED', label: 'Rechazado' },
  { value: 'INCUBATION', label: 'En incubación' },
  { value: 'COMPLETED', label: 'Completado' },
  { value: 'ARCHIVED', label: 'Archivado' },
];

const statusColors: Record<string, { label: string; color: string; bg: string }> = {
  DRAFT: { label: 'Borrador', color: 'var(--text-muted)', bg: 'var(--surface-subtle)' },
  SUBMITTED: { label: 'Presentado', color: 'var(--color-accent-600)', bg: 'var(--surface-subtle)' },
  IN_REVIEW: { label: 'En revisión', color: 'var(--color-warning)', bg: 'var(--color-warning-bg)' },
  APPROVED: { label: 'Aprobado', color: 'var(--color-success)', bg: 'var(--color-success-bg)' },
  REJECTED: { label: 'Rechazado', color: 'var(--color-danger)', bg: 'var(--color-danger-bg)' },
  INCUBATION: { label: 'En incubación', color: 'var(--color-accent-600)', bg: 'var(--surface-subtle)' },
  COMPLETED: { label: 'Completado', color: 'var(--color-brand-500)', bg: 'var(--color-brand-50)' },
  ARCHIVED: { label: 'Archivado', color: 'var(--text-muted)', bg: 'var(--surface-subtle)' },
};

function ProjectStatusBadge({ status }: { status: string }) {
  const norm = String(status).toUpperCase();
  const config = statusColors[norm] || { label: status, color: 'var(--text-muted)', bg: 'var(--surface-subtle)' };
  
  return (
    <span
      style={{ color: config.color, backgroundColor: config.bg }}
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-[var(--tracking-label)]"
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: config.color }} />
      {config.label}
    </span>
  );
}

function ProjectStatusSelect({
  project,
  onStatusChange,
  isMutating = false,
}: {
  project: AdminProjectSummary;
  onStatusChange?: (projectId: string, status: string) => Promise<void> | void;
  isMutating?: boolean;
}) {
  if (!onStatusChange) {
    return <ProjectStatusBadge status={project.status} />;
  }

  return (
    <Select
      value={project.status}
      disabled={isMutating}
      onValueChange={(status) => {
        if (status !== project.status) void onStatusChange(project.id, status);
      }}
    >
      <SelectTrigger
        aria-label={`Cambiar estado de ${project.name}`}
        className="h-9 min-w-[132px] rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-3)] text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
      >
        <SelectValue placeholder="Estado" />
      </SelectTrigger>
      <SelectContent>
        {projectStatusOptions.map((status) => (
          <SelectItem key={status.value} value={status.value}>
            {status.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function formatDate(value: string) {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function ProjectDates({ project, align = 'left' }: { project: AdminProjectSummary; align?: 'left' | 'right' }) {
  return (
    <div className={`text-xs font-semibold text-[var(--text-muted)] ${align === 'right' ? 'text-right' : 'text-left'}`}>
      <p>
        <span className="font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Inicio:</span>{' '}
        {formatDate(project.startDate ?? project.createdAt)}
      </p>
      <p className="mt-0.5">
        <span className="font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Fin:</span>{' '}
        {formatDate(project.endDate ?? project.updatedAt)}
      </p>
    </div>
  );
}

function LoadingRows({ isCompact }: { isCompact: boolean }) {
  return (
    <div className="space-y-[var(--space-3)]">
      {Array.from({ length: isCompact ? 3 : 5 }, (_, idx) => (
        <Skeleton key={idx} className="h-20 rounded-[var(--radius-lg)]" />
      ))}
    </div>
  );
}

function EmptyProjects() {
  return (
    <Card className="flex min-h-[320px] flex-col items-center justify-center border border-[var(--border-subtle)] text-center p-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-brand-100)] text-[var(--color-brand-700)]">
        <FolderKanban size={28} aria-hidden="true" />
      </div>
      <h2 className="mt-[var(--space-5)] text-lg font-black text-[var(--text-primary)]">Sin proyectos de innovación</h2>
      <p className="mt-[var(--space-2)] max-w-md text-sm text-[var(--text-muted)]">
        No se encontraron proyectos con los criterios de búsqueda seleccionados.
      </p>
    </Card>
  );
}

export function AdminProjectsList({
  projects,
  isLoading,
  isCompact,
  pageInfo,
  onPageChange,
  onDelete,
  onStatusChange,
  onView,
  onEdit,
  isMutating = false,
}: AdminProjectsListProps) {
  const [projectToDelete, setProjectToDelete] = useState<AdminProjectSummary | null>(null);

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    await onDelete?.(projectToDelete.id);
    setProjectToDelete(null);
  };

  if (isLoading) return <LoadingRows isCompact={isCompact} />;
  if (projects.length === 0) return <EmptyProjects />;

  const startRange = pageInfo.totalElements === 0 ? 0 : pageInfo.page * pageInfo.size + 1;
  const endRange = Math.min((pageInfo.page + 1) * pageInfo.size, pageInfo.totalElements);

  if (isCompact) {
    return (
      <div className="flex flex-col gap-[var(--space-4)]">
        <div className="grid grid-cols-1 gap-[var(--space-4)]">
          {projects.map((project) => (
            <Card
              key={project.id}
              className="border border-[var(--border-subtle)] bg-[var(--surface-base)] p-5 hover:shadow-md transition-all duration-200 space-y-4"
            >
              <div>
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-black text-base text-[var(--text-primary)] leading-tight line-clamp-2">
                    {project.name}
                  </h3>
                  <div className="shrink-0">
                    <ProjectStatusSelect project={project} onStatusChange={onStatusChange} isMutating={isMutating} />
                  </div>
                </div>
                <p className="text-sm text-[var(--text-muted)] mt-1.5 line-clamp-2">
                  {project.executiveSummary || 'Sin resumen ejecutivo registrado.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-subtle)] text-sm">
                {project.innovationLineId && (
                  <Badge variant="neutral" className="bg-[var(--surface-subtle)] font-bold text-xs">
                    {getInnovationLineLabel(project.innovationLineId)}
                  </Badge>
                )}
                {project.campusCode && (
                  <span className="flex items-center gap-1 text-[var(--text-muted)] text-xs">
                    <MapPin size={12} /> {project.campusCode}
                  </span>
                )}
                <div className="ml-auto">
                  <ProjectDates project={project} align="right" />
                </div>
              </div>

              {/* Action Buttons Row for Compact Mobile Card */}
              <div className="flex items-center justify-end gap-[var(--space-2)] pt-3 border-t border-[var(--border-subtle)]">
                {onView && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onView(project);
                    }}
                    aria-label="Ver detalle de proyecto"
                    className="h-10 px-[var(--space-3)] rounded-full bg-[var(--surface-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-brand-100)] flex items-center justify-center gap-1.5 text-xs font-bold shrink-0"
                  >
                    <Eye size={14} aria-hidden="true" />
                    Ver
                  </Button>
                )}
                {onEdit && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(project);
                    }}
                    aria-label="Editar proyecto"
                    className="h-10 px-[var(--space-3)] rounded-full bg-[var(--surface-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-brand-100)] flex items-center justify-center gap-1.5 text-xs font-bold shrink-0"
                  >
                    <Pencil size={14} aria-hidden="true" />
                    Editar
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setProjectToDelete(project);
                  }}
                  aria-label="Eliminar proyecto"
                  className="h-10 px-[var(--space-3)] rounded-full bg-[var(--surface-subtle)] text-[var(--color-danger)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-danger-bg)] flex items-center justify-center gap-1.5 text-xs font-bold shrink-0"
                >
                  <Trash2 size={14} aria-hidden="true" />
                  Eliminar
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Compact Pagination */}
        <Card className="flex flex-col gap-[var(--space-3)] rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs font-bold text-[var(--text-muted)] text-center sm:text-left">
            {pageInfo.totalElements} proyectos · Página {pageInfo.page + 1} de {pageInfo.totalPages}
          </div>
          <div className="flex gap-[var(--space-2)] justify-center sm:justify-end">
            <Button
              type="button"
              variant="outlined"
              size="sm"
              disabled={pageInfo.first || isLoading}
              onClick={() => onPageChange(pageInfo.page - 1)}
              className="h-[38px] border-transparent bg-[var(--surface-base)] shadow-[var(--shadow-xs)] hover:bg-[var(--surface-subtle)]"
            >
              Anterior
            </Button>
            <Button
              type="button"
              variant="outlined"
              size="sm"
              disabled={pageInfo.last || isLoading}
              onClick={() => onPageChange(pageInfo.page + 1)}
              className="h-[38px] border-transparent bg-[var(--surface-base)] shadow-[var(--shadow-xs)] hover:bg-[var(--surface-subtle)]"
            >
              Siguiente
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Desktop Table View
  return (
    <Card className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-0 shadow-[var(--shadow-card)]">
      <div className="grid grid-cols-[2fr_1fr_1.2fr_150px_170px_150px] items-center gap-[var(--space-5)] bg-[var(--color-brand-500)] px-[var(--space-6)] py-[var(--space-4)] text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--color-text-inverse)]">
        <span className="text-[var(--color-text-inverse)]">Proyecto</span>
        <span className="text-left text-[var(--color-text-inverse)]">Línea</span>
        <span className="text-left text-[var(--color-text-inverse)]">Sede / Carrera</span>
        <span className="text-center text-[var(--color-text-inverse)]">Estado</span>
        <span className="text-right text-[var(--color-text-inverse)]">Fechas</span>
        <span className="text-center text-[var(--color-text-inverse)]">Acción</span>
      </div>

      {projects.map((project) => (
        <div
          key={project.id}
          className="group grid grid-cols-[2fr_1fr_1.2fr_150px_170px_150px] items-center gap-[var(--space-5)] px-[var(--space-6)] py-[var(--space-5)] border-b border-[var(--border-subtle)] last:border-b-0 transition-colors duration-[var(--duration-base)] hover:bg-[var(--surface-subtle)]"
        >
          {/* Col 1: Identity */}
          <div className="min-w-0">
            <p className="truncate text-sm font-black text-[var(--text-primary)] group-hover:text-[var(--color-accent-600)] transition-colors duration-200">
              {project.name}
            </p>
            <p className="truncate text-xs text-[var(--text-muted)] mt-1">
              {project.executiveSummary || 'Sin resumen ejecutivo registrado.'}
            </p>
          </div>

          {/* Col 2: Line */}
          <div className="flex justify-start min-w-0">
            {project.innovationLineId ? (
              <Badge variant="neutral" className="bg-[var(--surface-subtle)] border border-[var(--border-default)] font-bold text-xs group-hover:bg-[var(--surface-base)] truncate max-w-full">
                {getInnovationLineLabel(project.innovationLineId)}
              </Badge>
            ) : (
              <span className="text-xs text-[var(--text-muted)] italic">Ninguna</span>
            )}
          </div>

          {/* Col 3: Campus & Career */}
          <div className="text-left text-xs text-[var(--text-secondary)] min-w-0">
            <p className="font-bold flex items-center justify-start gap-1">
              <MapPin size={11} className="text-[var(--text-muted)]" /> {project.campusCode || 'LIMA'}
            </p>
            <p className="truncate text-[10px] text-[var(--text-muted)] mt-0.5" title={project.careerCode || ''}>
              {project.careerCode || 'No asignada'}
            </p>
          </div>

          {/* Col 4: Status */}
          <div className="flex justify-center">
            <ProjectStatusSelect project={project} onStatusChange={onStatusChange} isMutating={isMutating} />
          </div>

          {/* Col 5: Project Dates */}
          <div className="flex justify-end">
            <ProjectDates project={project} align="right" />
          </div>

          {/* Col 6: Actions */}
          <div className="flex justify-center items-center gap-[var(--space-2)]">
            {onView && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onView(project);
                }}
                aria-label="Ver detalle de proyecto"
                className="h-9 w-9 p-0 rounded-full bg-[var(--surface-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-brand-100)] flex items-center justify-center"
              >
                <Eye size={15} aria-hidden="true" />
              </Button>
            )}
            {onEdit && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(project);
                }}
                aria-label="Editar proyecto"
                className="h-9 w-9 p-0 rounded-full bg-[var(--surface-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-brand-100)] flex items-center justify-center"
              >
                <Pencil size={15} aria-hidden="true" />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setProjectToDelete(project);
              }}
              aria-label="Eliminar proyecto"
              className="h-9 w-9 p-0 rounded-full bg-[var(--surface-subtle)] text-[var(--color-danger)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-danger-bg)] flex items-center justify-center shrink-0"
            >
              <Trash2 size={15} aria-hidden="true" />
            </Button>
          </div>
        </div>
      ))}

      {/* Pagination Footer */}
      <div className="flex flex-col gap-[var(--space-3)] border-t border-[var(--border-default)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-between bg-[var(--surface-subtle)]/30">
        <div className="text-xs font-bold text-[var(--text-muted)]">
          Mostrando <span className="font-black text-[var(--text-primary)]">{startRange}</span> - <span className="font-black text-[var(--text-primary)]">{endRange}</span> de <span className="font-black text-[var(--text-primary)]">{pageInfo.totalElements}</span> proyectos
          {pageInfo.totalPages > 1 && (
            <> · Página <span className="font-black text-[var(--text-primary)]">{pageInfo.page + 1}</span> de <span className="font-black text-[var(--text-primary)]">{pageInfo.totalPages}</span></>
          )}
        </div>
        <div className="flex gap-[var(--space-2)] sm:justify-end">
          <Button
            type="button"
            variant="outlined"
            size="sm"
            disabled={pageInfo.first || isLoading}
            onClick={() => onPageChange(pageInfo.page - 1)}
            className="h-[38px] border-transparent bg-[var(--surface-base)] shadow-[var(--shadow-xs)] hover:bg-[var(--surface-subtle)]"
          >
            Anterior
          </Button>
          <Button
            type="button"
            variant="outlined"
            size="sm"
            disabled={pageInfo.last || isLoading}
            onClick={() => onPageChange(pageInfo.page + 1)}
            className="h-[38px] border-transparent bg-[var(--surface-base)] shadow-[var(--shadow-xs)] hover:bg-[var(--surface-subtle)]"
          >
            Siguiente
          </Button>
        </div>
      </div>
      <ConfirmationModal
        open={Boolean(projectToDelete)}
        title="Eliminar proyecto"
        description={`Esta acción eliminará el proyecto "${projectToDelete?.name ?? ''}". No podrás revertirla después.`}
        confirmLabel="Eliminar"
        isConfirming={isMutating}
        onOpenChange={(open) => {
          if (!open) setProjectToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </Card>
  );
}
