import { useState } from 'react';
import { MapPin, FolderKanban, Trash2, Eye, Pencil } from 'lucide-react';
import { AdminDataTable, type AdminDataTableColumn } from '../ui/AdminDataTable';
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
      <>
        <div className="flex flex-col gap-[var(--space-4)]">
          <div className="grid grid-cols-1 gap-[var(--space-4)]">
            {projects.map((project) => (
              <Card
                key={project.id}
                className="space-y-4 border border-[var(--border-subtle)] bg-[var(--surface-base)] p-5 transition-all duration-200 hover:shadow-[var(--shadow-card)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-2 text-base font-black leading-tight text-[var(--text-primary)]">
                      {project.name}
                    </h3>
                    <div className="shrink-0">
                      <ProjectStatusSelect project={project} onStatusChange={onStatusChange} isMutating={isMutating} />
                    </div>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm text-[var(--text-muted)]">
                    {project.executiveSummary || 'Sin resumen ejecutivo registrado.'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-2 text-sm">
                  {project.innovationLineId && (
                    <Badge variant="neutral" className="bg-[var(--surface-subtle)] text-xs font-bold">
                      {getInnovationLineLabel(project.innovationLineId)}
                    </Badge>
                  )}
                  {project.campusCode && (
                    <span className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                      <MapPin size={12} /> {project.campusCode}
                    </span>
                  )}
                  <div className="ml-auto">
                    <ProjectDates project={project} align="right" />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-[var(--space-2)] border-t border-[var(--border-subtle)] pt-3">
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
                      className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-[var(--space-3)] text-xs font-bold text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-brand-100)]"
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
                      className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-[var(--space-3)] text-xs font-bold text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-brand-100)]"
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
                    className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-[var(--space-3)] text-xs font-bold text-[var(--color-danger)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-danger-bg)]"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Eliminar
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <Card className="flex flex-col gap-[var(--space-3)] rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
            <div className="text-center text-xs font-bold text-[var(--text-muted)] sm:text-left">
              {pageInfo.totalElements} proyectos · Página {pageInfo.page + 1} de {pageInfo.totalPages}
            </div>
            <div className="flex justify-center gap-[var(--space-2)] sm:justify-end">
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
      </>
    );
  }

  const columns: AdminDataTableColumn<AdminProjectSummary>[] = [
    {
      key: 'project',
      header: 'Proyecto',
      render: (project) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-black text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--color-accent-600)]">
            {project.name}
          </p>
          <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
            {project.executiveSummary || 'Sin resumen ejecutivo registrado.'}
          </p>
        </div>
      ),
    },
    {
      key: 'line',
      header: 'Línea',
      render: (project) => (
        <div className="flex min-w-0 justify-start">
          {project.innovationLineId ? (
            <Badge variant="neutral" className="max-w-full truncate border border-[var(--border-default)] bg-[var(--surface-subtle)] text-xs font-bold group-hover:bg-[var(--surface-base)]">
              {getInnovationLineLabel(project.innovationLineId)}
            </Badge>
          ) : (
            <span className="text-xs italic text-[var(--text-muted)]">Ninguna</span>
          )}
        </div>
      ),
    },
    {
      key: 'campus',
      header: 'Sede / Carrera',
      render: (project) => (
        <div className="min-w-0 text-left text-xs text-[var(--text-secondary)]">
          <p className="flex items-center justify-start gap-1 font-bold">
            <MapPin size={11} className="text-[var(--text-muted)]" /> {project.campusCode || 'LIMA'}
          </p>
          <p className="mt-0.5 truncate text-[10px] text-[var(--text-muted)]" title={project.careerCode || ''}>
            {project.careerCode || 'No asignada'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      headerClassName: 'text-center',
      cellClassName: 'flex justify-center',
      render: (project) => <ProjectStatusSelect project={project} onStatusChange={onStatusChange} isMutating={isMutating} />,
    },
    {
      key: 'dates',
      header: 'Fechas',
      headerClassName: 'text-right',
      cellClassName: 'flex justify-end',
      render: (project) => <ProjectDates project={project} align="right" />,
    },
    {
      key: 'actions',
      header: 'Acción',
      headerClassName: 'text-center',
      cellClassName: 'flex justify-center',
      render: (project) => (
        <div className="flex items-center justify-center gap-[var(--space-2)]">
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
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-subtle)] p-0 text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-brand-100)]"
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
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-subtle)] p-0 text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-brand-100)]"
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
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-subtle)] p-0 text-[var(--color-danger)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-danger-bg)]"
          >
            <Trash2 size={15} aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  const footer = (
    <div className="flex flex-col gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-subtle)]/30 px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-between">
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
  );

  return (
    <>
      <AdminDataTable
        items={projects}
        columns={columns}
        getRowKey={(project) => project.id}
        gridTemplateColumns="2fr 1fr 1.2fr 150px 170px 150px"
        footer={footer}
      />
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
    </>
  );
}
