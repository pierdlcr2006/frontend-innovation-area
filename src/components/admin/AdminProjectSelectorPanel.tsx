import { Search } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Skeleton } from '../ui/Skeleton';
import { AdminEmptyState } from './AdminEmptyState';
import { ProjectStatusBadge } from './AdminStatusBadge';
import { cn } from '../../lib/utils';
import type { AdminProjectSummary } from '../../features/admin/types';

type AdminProjectSelectorPagination = {
  currentPage: number;
  totalPages: number;
  isFirstPage: boolean;
  isLastPage: boolean;
  onPreviousPage: () => void;
  onNextPage: () => void;
};

type AdminProjectSelectorPanelProps = {
  projects: AdminProjectSummary[];
  selectedProject: AdminProjectSummary | null;
  searchValue: string;
  isLoading: boolean;
  title?: string;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
  listClassName?: string;
  getMetaLabel?: (project: AdminProjectSummary) => string;
  pagination?: AdminProjectSelectorPagination;
  onSearchChange: (value: string) => void;
  onSelectProject: (project: AdminProjectSummary) => void | Promise<void>;
  tourId?: string;
  searchTourId?: string;
  itemTourId?: string;
};

const defaultMetaLabel = (project: AdminProjectSummary) => project.campusCode ?? 'Sede CDI';

export function AdminProjectSelectorPanel({
  projects,
  selectedProject,
  searchValue,
  isLoading,
  title = 'Proyectos',
  searchPlaceholder = 'Buscar proyecto',
  searchAriaLabel = 'Buscar proyecto',
  emptyTitle = 'Sin proyectos',
  emptyDescription = 'Ajusta la busqueda para encontrar proyectos.',
  className,
  listClassName,
  getMetaLabel = defaultMetaLabel,
  pagination,
  onSearchChange,
  onSelectProject,
  tourId,
  searchTourId,
  itemTourId,
}: AdminProjectSelectorPanelProps) {
  return (
    <Card data-tour={tourId} className={cn('flex flex-col overflow-hidden border border-[var(--border-default)] bg-[var(--surface-base)] p-0', className)}>
      <div className="shrink-0 border-b border-[var(--border-subtle)] p-[var(--space-4)]">
        <p className="text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
          {title}
        </p>
        <div data-tour={searchTourId}>
          <Input
            aria-label={searchAriaLabel}
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            icon={<Search size={16} aria-hidden="true" />}
            className="mt-[var(--space-3)] h-11 rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] placeholder:text-[var(--text-muted)]"
          />
        </div>
      </div>

      <div className={cn('min-h-0 flex-1 overflow-y-auto p-[var(--space-3)] custom-scrollbar', listClassName)}>
        {isLoading ? (
          <ProjectSelectorSkeleton />
        ) : projects.length === 0 ? (
          <AdminEmptyState
            icon={<Search size={26} aria-hidden="true" />}
            title={emptyTitle}
            description={emptyDescription}
            minHeightClassName="min-h-[280px]"
          />
        ) : (
          <div className="space-y-[var(--space-2)]">
            {projects.map((project, index) => {
              const active = selectedProject?.id === project.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => void onSelectProject(project)}
                  data-tour={index === 0 ? itemTourId : undefined}
                  className={cn(
                    'w-full cursor-pointer rounded-[var(--radius-lg)] border p-[var(--space-3)] text-left transition-all',
                    active
                      ? 'border-[var(--border-subtle)] bg-[var(--color-brand-50)] shadow-[var(--shadow-elevated)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-base)] hover:border-[var(--border-default)] hover:bg-[var(--surface-subtle)]'
                  )}
                >
                  <div className="flex items-start gap-[var(--space-2)]">
                    <p className="break-words text-[length:var(--text-sm)] font-black text-[var(--text-primary)]">
                      {project.name}
                    </p>
                  </div>
                  <div className="mt-[var(--space-2)] flex flex-wrap items-center gap-[var(--space-2)]">
                    <ProjectStatusBadge status={project.status} />
                    <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                      {getMetaLabel(project)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex shrink-0 items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--surface-subtle)]/30 p-[var(--space-3)] text-[length:var(--text-xs)] font-bold text-[var(--text-secondary)]">
          <Button
            type="button"
            variant="outlined"
            size="sm"
            disabled={pagination.isFirstPage}
            onClick={pagination.onPreviousPage}
            className="h-9 px-[var(--space-3)]"
          >
            Anterior
          </Button>
          <span>
            {pagination.currentPage + 1} de {pagination.totalPages}
          </span>
          <Button
            type="button"
            variant="outlined"
            size="sm"
            disabled={pagination.isLastPage}
            onClick={pagination.onNextPage}
            className="h-9 px-[var(--space-3)]"
          >
            Siguiente
          </Button>
        </div>
      )}
    </Card>
  );
}

function ProjectSelectorSkeleton() {
  return (
    <div className="space-y-[var(--space-2)]">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] p-[var(--space-3)]">
          <Skeleton variant="text" className="h-4 w-4/5" />
          <Skeleton variant="text" className="mt-[var(--space-2)] h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}
