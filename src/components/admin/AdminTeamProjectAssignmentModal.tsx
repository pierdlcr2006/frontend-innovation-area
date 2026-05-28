import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Check, FolderKanban, Link2Off } from 'lucide-react';
import { useAdminProjects } from '../../features/admin/hooks/useAdminProjects';
import type { AdminProjectSearchParams, AdminProjectSummary, AdminTeamSummary } from '../../features/admin/types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { FormModalShell } from '../ui/FormModalShell';
import { Modal } from '../ui/Modal';
import { SearchInput } from '../ui/SearchInput';
import { Skeleton } from '../ui/Skeleton';
import { cn, getInnovationLineLabel } from '../../lib/utils';

type AdminTeamProjectAssignmentModalProps = {
  open: boolean;
  team: AdminTeamSummary | null;
  currentProject: AdminProjectSummary | null;
  isSaving: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (project: AdminProjectSummary | null) => Promise<void>;
};

function formatDate(value?: string | null) {
  if (!value) return 'Sin fecha';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function ProjectRowCard({
  project,
  selected,
  onSelect,
}: {
  project: AdminProjectSummary;
  selected: boolean;
  onSelect: (project: AdminProjectSummary) => void;
}) {
  return (
    <div
      className={cn(
        'grid gap-[var(--space-4)] rounded-[var(--radius-xl)] border bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)] transition-colors md:grid-cols-[minmax(0,1.3fr)_minmax(180px,0.7fr)_auto] md:items-center',
        selected ? 'border-[var(--border-brand)] ring-2 ring-[var(--color-brand-100)]' : 'border-[var(--border-subtle)]',
      )}
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-black text-[var(--text-primary)]">{project.name}</p>
        <p className="mt-1 text-xs font-bold uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
          {getInnovationLineLabel(project.innovationLineId)}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-[var(--space-2)] text-xs font-bold text-[var(--text-secondary)]">
        <CalendarDays size={15} aria-hidden="true" className="text-[var(--text-muted)]" />
        <span>{formatDate(project.startDate)}</span>
        <span className="text-[var(--text-muted)]">-</span>
        <span>{formatDate(project.endDate)}</span>
      </div>

      <Button
        type="button"
        variant={selected ? 'navy' : 'outlined'}
        size="sm"
        disabled={selected}
        onClick={() => onSelect(project)}
        className="h-9 min-w-[124px] px-4 text-xs font-bold"
      >
        {selected && <Check size={15} aria-hidden="true" />}
        {selected ? 'Seleccionado' : 'Seleccionar'}
      </Button>
    </div>
  );
}

export function AdminTeamProjectAssignmentModal({
  open,
  team,
  currentProject,
  isSaving,
  onOpenChange,
  onConfirm,
}: AdminTeamProjectAssignmentModalProps) {
  const [search, setSearch] = useState('');
  const [selectedProject, setSelectedProject] = useState<AdminProjectSummary | null>(currentProject);
  const [localError, setLocalError] = useState<string | null>(null);

  const filters = useMemo<AdminProjectSearchParams>(() => ({
    search,
    page: 0,
    size: 8,
    sort: 'updatedAt,desc',
  }), [search]);

  const projects = useAdminProjects(filters);

  // ── Stable content: only refreshes when loading finishes (isLoading false→true→false).
  // This prevents the results area from flickering to empty during each search request.
  const wasLoadingRef = useRef(false);
  const [stableContent, setStableContent] = useState<AdminProjectSummary[]>([]);
  const [stableEmpty, setStableEmpty] = useState(false);

  useEffect(() => {
    if (projects.isLoading) {
      wasLoadingRef.current = true;
      return;
    }
    // Only commit when transitioning FROM loading
    if (wasLoadingRef.current) {
      wasLoadingRef.current = false;
      setStableContent(projects.page.content);
      setStableEmpty(projects.page.content.length === 0);
    }
  }, [projects.isLoading, projects.page.content]);

  useEffect(() => {
    if (!open) return;
    setSelectedProject(currentProject);
    setLocalError(null);
  }, [currentProject, open]);

  const selectedProjectId = selectedProject?.id ?? null;
  const currentProjectId = currentProject?.id ?? null;
  const hasChanges = selectedProjectId !== currentProjectId;

  const handleConfirm = async () => {
    if (!hasChanges) {
      onOpenChange(false);
      return;
    }

    setLocalError(null);
    try {
      await onConfirm(selectedProject);
      onOpenChange(false);
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : 'No pudimos actualizar la asignación.');
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <FormModalShell
        title={currentProject ? 'Gestionar proyecto' : 'Asignar proyecto'}
        description={`Selecciona el proyecto que estará vinculado al team ${team?.name ?? ''}.`}
        className="max-w-[920px]"
        bodyClassName="space-y-[var(--space-5)]"
        footer={(
          <div className="flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outlined"
              disabled={isSaving}
              onClick={() => onOpenChange(false)}
              className="h-9 px-4 text-xs font-bold shadow-none"
            >
              Cancelar
            </Button>
          <div className="flex flex-col gap-[var(--space-3)] sm:flex-row sm:items-center">
              {/* Only render Desasignar when there is an active selection to remove */}
              {selectedProject !== null && (
                <Button
                  type="button"
                  variant="outlined"
                  disabled={isSaving}
                  onClick={() => setSelectedProject(null)}
                  className="h-9 px-4 text-xs font-bold shadow-none"
                >
                  <Link2Off size={16} aria-hidden="true" />
                  Desasignar
                </Button>
              )}
              <Button
                type="button"
                variant="navy"
                disabled={isSaving || !hasChanges}
                onClick={handleConfirm}
                className="h-9 border border-[var(--border-brand)] px-4 text-xs font-bold shadow-[var(--shadow-card)]"
              >
                {isSaving ? 'Guardando...' : 'Confirmar'}
              </Button>
            </div>
          </div>
        )}
      >
        {(localError || projects.error) && (
          <div className="rounded-[var(--radius-lg)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] px-[var(--space-4)] py-[var(--space-3)] text-sm font-bold text-[var(--color-danger)]">
            {localError ?? projects.error}
          </div>
        )}

        <div className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)]">
          <div className="mb-[var(--space-3)] flex flex-wrap items-center gap-[var(--space-3)]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--text-primary)]">
              <FolderKanban size={18} aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-secondary)]">
                Proyecto seleccionado
              </p>
              <p className="text-sm font-bold text-[var(--text-muted)]">
                {selectedProject?.name ?? 'Sin proyecto asignado'}
              </p>
            </div>
            {selectedProject && (
              <Badge variant="info" size="sm">
                {getInnovationLineLabel(selectedProject.innovationLineId)}
              </Badge>
            )}
          </div>
          <SearchInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onClear={() => setSearch('')}
            placeholder="Buscar proyecto..."
            containerClassName="min-w-0"
            className="h-[46px] rounded-[var(--radius-md)] bg-[var(--surface-base)] pr-[var(--space-10)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]"
          />
        </div>

        {/* Fixed-height results area: skeleton overlays the previous list so the modal
            height stays stable and does not flicker during search requests. */}
        <div className="relative max-h-[42vh] min-h-[280px] overflow-y-auto pr-[var(--space-1)]">
          {/* Stable list: shows last committed results — never clears during a new search */}
          <div
            aria-hidden={projects.isLoading}
            className={cn(
              'space-y-[var(--space-3)] transition-opacity duration-150',
              projects.isLoading ? 'opacity-0 pointer-events-none select-none' : 'opacity-100',
            )}
          >
            {stableEmpty && (
              <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-6)] text-center">
                <p className="text-sm font-black text-[var(--text-primary)]">No hay proyectos disponibles</p>
                <p className="mt-1 text-xs font-bold text-[var(--text-muted)]">Ajusta la búsqueda para encontrar otro proyecto.</p>
              </div>
            )}
            {stableContent.map((project) => (
              <ProjectRowCard
                key={project.id}
                project={project}
                selected={selectedProjectId === project.id}
                onSelect={setSelectedProject}
              />
            ))}
          </div>

          {/* Skeleton overlay: sits on top of the previous list while loading */}
          {projects.isLoading && (
            <div className="absolute inset-0 space-y-[var(--space-3)]">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-[86px] rounded-[var(--radius-xl)]" />
              ))}
            </div>
          )}
        </div>
      </FormModalShell>
    </Modal>
  );
}
