import { useEffect, useState, useMemo } from 'react';
import {
  UsersRound,
  Shield,
  FolderKanban,
  Layers3,
  CalendarDays,
  Eye,
  Pencil,
  Trash2,
  Sparkles,
  Megaphone,
  Trophy,
  Lock,
  Archive,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Switch } from '../ui/Switch';
import { Card } from '../ui/Card';

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Borrador',
  OPEN: 'Abierto/a',
  CLOSED: 'Cerrado/a',
  ARCHIVED: 'Archivado/a',
};

const PERIOD_LABELS: Record<string, string> = {
  MID_YEAR: 'Mitad de año',
  END_YEAR: 'Fin de año',
};
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/Select';
import type { CSSProperties, ReactNode } from 'react';
import type { AdminProjectSummary, UserStatus, UserSummary } from '@domain';
import { ConfirmationModal } from '../ui/ConfirmationModal';
import { Loading } from '../ui/Spinner';
import { Button } from '../ui/Button';
import { AdminDetailModal } from './AdminDetailModal';
import { AdminRowActions } from './AdminRowActions';
import type { AdminRowAction } from './AdminRowActions';
import { 
  AdminStatusBadge, 
  AdminUserTypeBadge, 
  PROJECT_STATUS_OPTIONS, 
  ProjectStatusBadge,
  InnovationLineStatusBadge 
} from './AdminStatusBadge';
import { AdminEmptyState } from './AdminEmptyState';
import { useAdminUserDetails } from '../../hooks/admin/useAdminUserDetails';
import { cn, getInnovationLineLabel } from '@shared/utils';

export type AdminDataTableColumn<T> = {
  key: string;
  header: ReactNode;
  render: (item: T, index: number) => ReactNode;
  headerClassName?: string;
  cellClassName?: string;
};

type AdminDataTableProps<T> = {
  items: T[];
  columns: AdminDataTableColumn<T>[];
  getRowKey: (item: T, index: number) => string;
  gridTemplateColumns: string;
  footer?: ReactNode;
  cardClassName?: string;
  rowClassName?: string | ((item: T, index: number) => string);
  isCompact?: boolean;
  compactClassName?: string;
  compactGridClassName?: string;
  renderCompactItem?: (item: T, index: number) => ReactNode;
  isLoading?: boolean;
  emptyState?: ReactNode;
  tourId?: string;
  appearance?: 'default' | 'neutral';
  heading?: ReactNode;
  tableLabel?: string;
};

export function AdminDataTable<T>({
  items,
  columns,
  getRowKey,
  gridTemplateColumns,
  footer,
  cardClassName,
  rowClassName,
  isCompact = false,
  compactClassName,
  compactGridClassName,
  renderCompactItem,
  isLoading = false,
  emptyState,
  tourId,
  appearance = 'default',
  heading,
  tableLabel,
}: AdminDataTableProps<T>) {
  const gridStyle: CSSProperties = { gridTemplateColumns };
  const showEmptyState = !isLoading && items.length === 0 && emptyState;

  if (isCompact && renderCompactItem) {
    return (
      <div data-tour={tourId} className={cn('flex flex-col gap-[var(--space-4)]', compactClassName)}>
        {heading}
        {isLoading && (
          <Loading message="Cargando información..." />
        )}

        {showEmptyState && emptyState}

        {!isLoading && !showEmptyState && (
          <div className={cn('grid grid-cols-1 gap-[var(--space-4)]', compactGridClassName)}>
            {items.map((item, index) => (
              <div key={getRowKey(item, index)}>
                {renderCompactItem(item, index)}
              </div>
            ))}
          </div>
        )}

        {!isLoading && !showEmptyState && footer}
      </div>
    );
  }

  return (
    <Card data-tour={tourId} className={cn('overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-0 shadow-[var(--shadow-card)]', cardClassName)}>
      {heading}
      <div role="table" aria-label={tableLabel}>
        <div
          role="row"
          className={cn(
            'grid items-center gap-[var(--space-5)] px-[var(--space-6)] py-[var(--space-4)] text-[length:var(--text-xs)]',
            appearance === 'neutral'
              ? 'border-b border-[var(--border-default)] bg-[var(--surface-subtle)] font-semibold text-[var(--text-secondary)]'
              : 'rounded-t-[var(--radius-xl)] bg-[var(--color-brand-500)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-inverse)]',
          )}
          style={gridStyle}
        >
          {columns.map((column) => (
            <div key={column.key} role="columnheader" className={column.headerClassName}>
              {column.header}
            </div>
          ))}
        </div>

        <div className="divide-y divide-[var(--border-subtle)]" role="rowgroup">
          {isLoading && (
            <Loading message="Cargando información..." />
          )}

          {showEmptyState && (
            <div className="px-[var(--space-6)] py-[var(--space-6)]">
              {emptyState}
            </div>
          )}

          {!isLoading && items.map((item, index) => (
              <div
                key={getRowKey(item, index)}
                role="row"
                className={cn(
                  'group grid items-center gap-[var(--space-5)] px-[var(--space-6)] transition-colors duration-[var(--duration-base)] hover:bg-[var(--surface-subtle)]',
                  appearance === 'neutral' ? 'py-[var(--space-2)]' : 'py-[var(--space-5)]',
                  typeof rowClassName === 'function' ? rowClassName(item, index) : rowClassName,
                )}
                style={gridStyle}
              >
                {columns.map((column) => (
                  <div key={column.key} role="cell" className={column.cellClassName}>
                    {column.render(item, index)}
                  </div>
                ))}
              </div>
            ))}
        </div>
      </div>

      {!isLoading && !showEmptyState && footer}
    </Card>
  );
}

type AdminDataTableFooterProps = {
  label: string;
  totalItems: number;
  page: number;
  size: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  isLoading?: boolean;
  variant?: 'table' | 'card';
  onPageChange: (page: number) => void;
  /** Si se pasan junto con onSizeChange, muestra un selector de filas por página. */
  pageSizeOptions?: number[];
  pageSizeUnit?: string;
  onSizeChange?: (size: number) => void;
};

export function AdminDataTableFooter({
  label,
  totalItems,
  page,
  size,
  totalPages,
  first,
  last,
  isLoading = false,
  variant = 'table',
  onPageChange,
  pageSizeOptions,
  pageSizeUnit = 'filas',
  onSizeChange,
}: AdminDataTableFooterProps) {
  const startRange = totalItems === 0 ? 0 : page * size + 1;
  const endRange = Math.min((page + 1) * size, totalItems);
  const showSizeSelector = Boolean(pageSizeOptions?.length && onSizeChange);

  return (
    <div
      className={cn(
        'flex flex-col gap-[var(--space-3)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-between',
        variant === 'table' && 'border-t border-[var(--border-default)] bg-[var(--surface-subtle)]/30',
        variant === 'card' && 'rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-card)]',
      )}
    >
      <div className="flex flex-col items-center gap-[var(--space-2)] sm:flex-row sm:items-center sm:gap-[var(--space-4)]">
        <div className="text-center text-xs font-bold text-[var(--text-muted)] sm:text-left">
          Mostrando <span className="font-black text-[var(--text-primary)]">{startRange}</span> - <span className="font-black text-[var(--text-primary)]">{endRange}</span> de <span className="font-black text-[var(--text-primary)]">{totalItems}</span> {label}
          {totalPages > 1 && (
            <> · Página <span className="font-black text-[var(--text-primary)]">{page + 1}</span> de <span className="font-black text-[var(--text-primary)]">{totalPages}</span></>
          )}
        </div>

        {showSizeSelector && (
          <Select value={String(size)} onValueChange={(value) => onSizeChange!(Number(value))}>
            <SelectTrigger
              aria-label={`${pageSizeUnit === 'filas' ? 'Filas' : pageSizeUnit} por página de ${label}`}
              disabled={isLoading}
              className="h-[34px] w-[130px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-xs shadow-[var(--shadow-xs)]"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions!.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option} {pageSizeUnit}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="flex justify-center gap-[var(--space-2)] sm:justify-end">
        <Button
          type="button"
          variant="outlined"
          size="sm"
          disabled={first || isLoading}
          onClick={() => onPageChange(page - 1)}
          className="h-[38px] border-transparent bg-[var(--surface-base)] shadow-[var(--shadow-xs)] hover:bg-[var(--surface-subtle)]"
        >
          Anterior
        </Button>
        <Button
          type="button"
          variant="outlined"
          size="sm"
          disabled={last || isLoading}
          onClick={() => onPageChange(page + 1)}
          className="h-[38px] border-transparent bg-[var(--surface-base)] shadow-[var(--shadow-xs)] hover:bg-[var(--surface-subtle)]"
        >
          Siguiente
        </Button>
      </div>
    </div>
  );
}

// Helper functions

function formatDate(value: string | null | undefined) {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

// User toggle actions inline sub-component
function UserRowActions({ user, capabilities, onView, onEdit, onStatusChange }: {
  user: UserSummary;
  capabilities?: { canUpdate: boolean; canDisable: boolean };
  onEdit?: (user: UserSummary) => void;
  onView?: (user: UserSummary) => void;
  onStatusChange?: (userId: string, status: UserStatus) => Promise<void> | void;
}) {
  const [visualActive, setVisualActive] = useState(user.status === 'ACTIVE');
  const [isPending, setIsPending] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    setVisualActive(user.status === 'ACTIVE');
  }, [user.status]);

  const handleToggle = () => {
    if (isPending || !onStatusChange) return;

    if (visualActive) {
      setIsConfirmOpen(true);
    } else {
      void executeStatusChange('ACTIVE');
    }
  };

  const executeStatusChange = async (targetStatus: 'ACTIVE' | 'DISABLED') => {
    setIsPending(true);
    try {
      await onStatusChange!(user.id, targetStatus);
      setVisualActive(targetStatus === 'ACTIVE');
    } catch {
      // Keep visual state in sync with previous state
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div data-tour="admin.users.row-actions" className="flex items-center justify-end gap-[var(--space-2)]">
      <AdminRowActions
        actions={[
          ...(onView ? [{ key: 'view', label: 'Ver detalle de usuario', icon: <Eye size={16} aria-hidden="true" />, onClick: () => onView(user) }] : []),
          ...(onEdit ? [{ key: 'edit', label: 'Editar usuario', icon: <Pencil size={16} aria-hidden="true" />, disabled: !capabilities?.canUpdate, onClick: () => onEdit(user) }] : []),
        ]}
      />
      <div data-tour="admin.users.row-status" className="flex min-h-[44px] items-center px-1">
        <Switch
          checked={visualActive}
          onChange={handleToggle}
          disabled={!capabilities?.canDisable || isPending}
          id={`user-status-${user.id}`}
        />
      </div>

      <ConfirmationModal
        open={isConfirmOpen}
        title="Desactivar usuario"
        description={`¿Estás seguro de que deseas desactivar a ${user.fullName}? Esto suspenderá temporalmente sus accesos a la plataforma.`}
        confirmLabel="Desactivar"
        cancelLabel="Cancelar"
        variant="danger"
        isConfirming={isPending}
        onOpenChange={setIsConfirmOpen}
        onConfirm={async () => {
          await executeStatusChange('DISABLED');
          setIsConfirmOpen(false);
        }}
      />
    </div>
  );
}

// Project Status Dropdown Select inline sub-component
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
        {PROJECT_STATUS_OPTIONS.map((status) => (
          <SelectItem key={status.value} value={status.value}>
            {status.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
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

type AdminTableProps = {
  type: 'users' | 'teams' | 'projects' | 'innovation_lines' | 'events' | 'roles' | 'calls' | 'challenges';
  items: any[];
  isLoading: boolean;
  isCompact: boolean;
  pageInfo?: {
    totalElements: number;
    totalPages: number;
    page: number;
    size: number;
    first: boolean;
    last: boolean;
  };
  onPageChange?: (page: number) => void;
  /** Si se pasan junto con onSizeChange, el footer muestra un selector de filas por página. */
  pageSizeOptions?: number[];
  onSizeChange?: (size: number) => void;
  isMutating?: boolean;

  // Common callbacks
  onView?: (item: any) => void;
  onEdit?: (item: any) => void;
  onDelete?: (item: any) => void | Promise<void>;
  // Projects: enviar el proyecto al chat de IA (con el proyecto preseleccionado)
  onChatWithAI?: (item: any) => void;

  // Users Specific
  capabilities?: {
    canUpdate: boolean;
    canDisable: boolean;
  };
  // Polimórfico: usuarios usan UserStatus y proyectos un status libre; tipado
  // estricto pendiente para el núcleo genérico de la tabla (deuda documentada).
  onStatusChange?: (id: string, status: any) => Promise<void> | void;

  // Teams Specific
  tourId?: string;
  emptyState?: ReactNode;
};

export function AdminTable({
  type,
  items,
  isLoading,
  isCompact,
  pageInfo,
  onPageChange,
  pageSizeOptions,
  onSizeChange,
  isMutating = false,
  onView,
  onEdit,
  onDelete,
  onChatWithAI,
  capabilities,
  onStatusChange,
  tourId,
  emptyState: customEmptyState,
}: AdminTableProps) {
  // Users detail overlay state (orquestado por el use-case hook)
  const {
    selectedUserId,
    details,
    isDetailLoading,
    detailError,
    viewDetail: handleUserViewDetail,
    closeDetail,
  } = useAdminUserDetails();

  // Projects delete overlay state
  const [projectToDelete, setProjectToDelete] = useState<any>(null);

  useEffect(() => {
    if (type !== 'users') return undefined;

    const handleOpenDetail = () => {
      const firstUser = items[0];
      if (firstUser) {
        void handleUserViewDetail(firstUser);
      }
    };

    window.addEventListener('cdi:onboarding:admin-users-open-detail', handleOpenDetail);
    window.addEventListener('cdi:onboarding:admin-users-close-detail', closeDetail);
    return () => {
      window.removeEventListener('cdi:onboarding:admin-users-open-detail', handleOpenDetail);
      window.removeEventListener('cdi:onboarding:admin-users-close-detail', closeDetail);
    };
  }, [type, items, handleUserViewDetail, closeDetail]);

  const handleConfirmProjectDelete = async () => {
    if (!projectToDelete || !onDelete) return;
    await onDelete(projectToDelete.id);
    setProjectToDelete(null);
  };

  // 1. Generate columns depending on type
  const columns = useMemo<AdminDataTableColumn<any>[]>(() => {
    switch (type) {
      case 'users':
        return [
          {
            key: 'user',
            header: 'Usuario',
            render: (user) => (
              <div className="min-w-0">
                <p className="text-sm font-black text-[var(--text-primary)] break-words">{user.fullName}</p>
              </div>
            ),
          },
          {
            key: 'email',
            header: 'Correo',
            render: (user) => (
              <span className="text-xs font-semibold text-[var(--text-secondary)] break-all">
                {user.institutionalEmail}
              </span>
            ),
          },
          {
            key: 'type',
            header: 'Tipo',
            headerClassName: 'text-center',
            cellClassName: 'flex justify-center',
            render: (user) => <AdminUserTypeBadge userType={user.userType} />,
          },
          {
            key: 'status',
            header: 'Estado',
            headerClassName: 'text-center',
            cellClassName: 'flex justify-center',
            render: (user) => <AdminStatusBadge status={user.status} />,
          },
          {
            key: 'roles',
            header: 'Roles',
            render: (user) => (
              <div className="flex flex-wrap gap-[var(--space-2)]">
                {user.roles.map((role: string) => (
                  <Badge key={role} variant="neutral" className="shadow-[var(--shadow-xs)]">
                    {role}
                  </Badge>
                ))}
              </div>
            ),
          },
          {
            key: 'actions',
            header: 'Acciones',
            headerClassName: 'text-right',
            render: (user) => (
              <div onClick={(e) => e.stopPropagation()}>
                <UserRowActions 
                  user={user} 
                  capabilities={capabilities} 
                  onView={handleUserViewDetail} 
                  onEdit={onEdit} 
                  onStatusChange={onStatusChange} 
                />
              </div>
            ),
          },
        ];

      case 'teams':
        return [
          {
            key: 'team',
            header: 'Team',
            render: (team) => (
              <div className="min-w-0">
                <p className="text-sm font-black text-[var(--text-primary)] break-words">{team.name}</p>
              </div>
            ),
          },
          {
            key: 'campus',
            header: 'Sede',
            render: (team) => <span className="text-xs font-black text-[var(--text-secondary)]">{team.campusCode || 'Sin sede'}</span>,
          },
          {
            key: 'status',
            header: 'Estado',
            headerClassName: 'text-center',
            cellClassName: 'flex justify-center',
            render: (team) => <AdminStatusBadge status={team.status} fallbackStatus="ACTIVE" size="sm" />,
          },
          {
            key: 'tags',
            header: 'Tags',
            render: (team) => {
              const tags = team.tags ?? [];
              if (!tags.length) return <span className="text-xs italic text-[var(--text-muted)]">Sin tags</span>;
              return (
                <div className="flex flex-wrap gap-[var(--space-2)]">
                  {tags.slice(0, 3).map((tag: string) => (
                    <Badge key={tag} variant="neutral" size="sm">
                      {tag}
                    </Badge>
                  ))}
                  {tags.length > 3 && <Badge variant="neutral" size="sm">+{tags.length - 3}</Badge>}
                </div>
              );
            },
          },
          {
            key: 'actions',
            header: 'Acción',
            headerClassName: 'text-right',
            cellClassName: 'flex justify-end',
            render: (team) => {
              return (
                <AdminRowActions
                  onView={onView ? () => onView(team) : undefined}
                  onEdit={onEdit ? () => onEdit(team) : undefined}
                  onDelete={onDelete ? () => onDelete(team) : undefined}
                />
              );
            },
          },
        ];

      case 'projects':
        return [
          {
            key: 'project',
            header: 'Proyecto',
            render: (project) => (
              <div className="min-w-0">
                <p className="text-sm font-black text-[var(--text-primary)] break-words">
                  {project.name}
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
                  <Badge variant="neutral" className="max-w-full break-words whitespace-normal text-left text-xs font-bold">
                    {getInnovationLineLabel(project.innovationLineId)}
                  </Badge>
                ) : (
                  <span className="text-xs italic text-[var(--text-muted)]">Ninguna</span>
                )}
              </div>
            ),
          },
          {
            key: 'status',
            header: 'Estado',
            headerClassName: 'text-center',
            cellClassName: 'flex justify-center',
            render: (project) => (
              <ProjectStatusSelect 
                project={project} 
                onStatusChange={onStatusChange} 
                isMutating={isMutating} 
              />
            ),
          },
          {
            key: 'startDate',
            header: 'Fecha inicio',
            render: (project) => (
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {formatDate(project.startDate ?? project.createdAt)}
              </span>
            ),
          },
          {
            key: 'endDate',
            header: 'Fecha fin',
            render: (project) => (
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {formatDate(project.endDate ?? project.updatedAt)}
              </span>
            ),
          },
          {
            key: 'actions',
            header: 'Acción',
            headerClassName: 'text-center',
            cellClassName: 'flex justify-center',
            render: (project, index) => (
              <div data-tour={index === 0 ? "admin.projects.row-actions" : undefined}>
                <AdminRowActions
                  align="center"
                  actions={[
                    ...(onChatWithAI ? [{ key: 'ai', label: 'Consultar con IA', icon: <Sparkles size={15} aria-hidden="true" />, onClick: () => onChatWithAI(project) }] : []),
                    ...(onView ? [{ key: 'view', label: 'Ver detalle de proyecto', icon: <Eye size={15} aria-hidden="true" />, onClick: () => onView(project) }] : []),
                    ...(onEdit ? [{ key: 'edit', label: 'Editar proyecto', icon: <Pencil size={15} aria-hidden="true" />, onClick: () => onEdit(project) }] : []),
                    ...(onDelete ? [{ key: 'delete', label: 'Eliminar proyecto', icon: <Trash2 size={15} aria-hidden="true" />, tone: 'danger' as const, onClick: () => setProjectToDelete(project) }] : []),
                  ]}
                />
              </div>
            ),
          },
        ];

      case 'innovation_lines':
        return [
          {
            key: 'code',
            header: 'Código',
            render: (line) => (
              <span className="font-mono text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)] break-all">
                {line.code}
              </span>
            ),
          },
          {
            key: 'line',
            header: 'Nombre',
            render: (line) => (
              <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)] break-words">
                {line.name}
              </p>
            ),
          },
          {
            key: 'description',
            header: 'Descripción',
            render: (line) => (
              <p className="text-[length:var(--text-sm)] font-normal leading-5 text-[var(--text-secondary)]">
                {line.description || 'Sin descripción registrada.'}
              </p>
            ),
          },
          {
            key: 'status',
            header: 'Estado',
            headerClassName: 'text-right',
            cellClassName: 'flex justify-end',
            render: (line) => (
              <div className="flex items-center justify-end gap-[var(--space-2)]">
                <InnovationLineStatusBadge active={line.active} />
                {onEdit && (
                  <AdminRowActions actions={[{ key: 'edit', label: 'Editar línea', className: 'mentor-raised-action', icon: <Pencil size={16} aria-hidden="true" />, onClick: () => onEdit(line) }]} />
                )}
              </div>
            ),
          },
        ];

      case 'events':
        return [
          {
            key: 'type',
            header: 'Tipo',
            render: (event) => (
              <Badge variant="role" size="sm" appearance="soft">
                {event.type || 'Evento'}
              </Badge>
            ),
          },
          {
            key: 'name',
            header: 'Nombre',
            render: (event) => (
              <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)] break-words">
                {event.name}
              </p>
            ),
          },
          {
            key: 'description',
            header: 'Descripción',
            render: (event) => (
              <p className="text-[length:var(--text-sm)] font-normal leading-5 text-[var(--text-secondary)]">
                {event.description || 'Sin descripción registrada.'}
              </p>
            ),
          },
          {
            key: 'status',
            header: 'Estado',
            headerClassName: 'text-center',
            cellClassName: 'flex justify-center',
            render: (event) => <InnovationLineStatusBadge active={event.active} />,
          },
          {
            key: 'actions',
            header: 'Acciones',
            headerClassName: 'text-right',
            cellClassName: 'flex justify-end',
            render: (event) => (
              <AdminRowActions raised onEdit={onEdit ? () => onEdit(event) : undefined} />
            ),
          },
        ];

      case 'roles':
        return [
          {
            key: 'code',
            header: 'Código',
            render: (role) => (
              <span className="font-mono text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)] break-all">
                {role.code}
              </span>
            ),
          },
          {
            key: 'name',
            header: 'Nombre',
            render: (role) => (
              <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)] break-words">
                {role.name}
              </p>
            ),
          },
          {
            key: 'description',
            header: 'Descripción',
            render: (role) => (
              <p className="text-[length:var(--text-sm)] font-normal leading-5 text-[var(--text-secondary)]">
                {role.description || 'Sin descripción registrada.'}
              </p>
            ),
          },
          {
            key: 'status',
            header: 'Estado',
            headerClassName: 'text-center',
            cellClassName: 'flex justify-center',
            render: (role) => <InnovationLineStatusBadge active={role.active} />,
          },
          {
            key: 'actions',
            header: 'Acciones',
            headerClassName: 'text-right',
            cellClassName: 'flex justify-end',
            render: (role) => (
              <AdminRowActions onEdit={onEdit ? () => onEdit(role) : undefined} />
            ),
          },
        ];

      case 'calls':
        return [
          {
            key: 'title',
            header: 'Título de la convocatoria',
            render: (call) => (
              <div className="min-w-0">
                <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)] break-words">
                  {call.title}
                </p>
                {call.description && (
                  <p className="line-clamp-1 text-xs text-[var(--text-muted)] break-words">{call.description}</p>
                )}
              </div>
            ),
          },
          {
            key: 'eventEdition',
            header: 'Edición',
            render: (call) => (
              <span className="text-xs font-semibold text-[var(--text-secondary)] break-words">
                {call.edition?.name || 'Edición'}
              </span>
            ),
          },
          {
            key: 'year',
            header: 'Año',
            render: (call) => (
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {call.edition?.year || '-'}
              </span>
            ),
          },
          {
            key: 'period',
            header: 'Periodo',
            render: (call) => (
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {call.edition?.period ? PERIOD_LABELS[call.edition.period] || call.edition.period : '-'}
              </span>
            ),
          },
          {
            key: 'startDate',
            header: 'Fecha inicio',
            render: (call) => (
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {formatDate(call.startDate)}
              </span>
            ),
          },
          {
            key: 'endDate',
            header: 'Fecha fin',
            render: (call) => (
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {formatDate(call.endDate)}
              </span>
            ),
          },
          {
            key: 'status',
            header: 'Estado',
            headerClassName: 'text-center',
            cellClassName: 'flex justify-center',
            render: (call) => {
              const theme =
                call.status === 'OPEN'
                  ? 'success'
                  : call.status === 'DRAFT'
                    ? 'warning'
                    : call.status === 'CLOSED'
                      ? 'danger'
                      : 'neutral';
              return <Badge variant={theme}>{STATUS_LABELS[call.status] || call.status}</Badge>;
            },
          },
          {
            key: 'actions',
            header: 'Acciones',
            headerClassName: 'text-right',
            cellClassName: 'flex justify-end',
            render: (call) => {
              const actions: AdminRowAction[] = [];
              // Editable solo en DRAFT (todo) y OPEN (con restricciones que valida
              // el propio formulario); CLOSED/ARCHIVED ya no admiten edición.
              if ((call.status === 'DRAFT' || call.status === 'OPEN') && onEdit) {
                actions.push({
                  key: 'edit',
                  label: 'Editar Convocatoria',
                  icon: <Pencil size={14} />,
                  onClick: () => onEdit(call),
                });
              }
              if (call.status === 'DRAFT' && onStatusChange) {
                actions.push({
                  key: 'publish',
                  label: 'Publicar Convocatoria',
                  icon: <Megaphone size={14} />,
                  onClick: () => onStatusChange(call.id, 'OPEN'),
                });
              }
              if (call.status === 'OPEN' && onStatusChange) {
                actions.push({
                  key: 'close',
                  label: 'Cerrar Convocatoria',
                  icon: <Lock size={14} />,
                  onClick: () => onStatusChange(call.id, 'CLOSED'),
                });
              }
              if (call.status === 'CLOSED' && onStatusChange) {
                actions.push({
                  key: 'archive',
                  label: 'Archivar Convocatoria',
                  icon: <Archive size={14} />,
                  onClick: () => onStatusChange(call.id, 'ARCHIVED'),
                });
              }
              if (actions.length === 0) return null;
              return <AdminRowActions raised actions={actions} />;
            },
          },
        ];

      case 'challenges':
        return [
          {
            key: 'title',
            header: 'Reto / Declaración del problema',
            render: (challenge) => (
              <div className="min-w-0">
                <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)] break-words">
                  {challenge.title}
                </p>
                {challenge.problemStatement && (
                  <p className="line-clamp-2 text-xs text-[var(--text-muted)] break-words">{challenge.problemStatement}</p>
                )}
              </div>
            ),
          },
          {
            key: 'eventEdition',
            header: 'Edición',
            render: (challenge) => (
              <span className="text-xs font-semibold text-[var(--text-secondary)] break-words">
                {challenge.edition?.name || 'Edición'}
              </span>
            ),
          },
          {
            key: 'year',
            header: 'Año',
            render: (challenge) => (
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {challenge.edition?.year || '-'}
              </span>
            ),
          },
          {
            key: 'period',
            header: 'Periodo',
            render: (challenge) => (
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {challenge.edition?.period ? PERIOD_LABELS[challenge.edition.period] || challenge.edition.period : '-'}
              </span>
            ),
          },
          {
            key: 'line',
            header: 'Línea de Innovación',
            render: (challenge) => (
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {challenge.innovationLineCode || 'General'}
              </span>
            ),
          },
          {
            key: 'sponsor',
            header: 'Patrocinador',
            render: (challenge) => (
              <span className="text-xs text-[var(--text-secondary)]">
                {challenge.sponsor || 'Sin patrocinador'}
              </span>
            ),
          },
          {
            key: 'status',
            header: 'Estado',
            headerClassName: 'text-center',
            cellClassName: 'flex justify-center',
            render: (challenge) => {
              const theme =
                challenge.status === 'OPEN'
                  ? 'success'
                  : challenge.status === 'DRAFT'
                    ? 'warning'
                    : challenge.status === 'CLOSED'
                      ? 'danger'
                      : 'neutral';
              return <Badge variant={theme}>{STATUS_LABELS[challenge.status] || challenge.status}</Badge>;
            },
          },
          {
            key: 'actions',
            header: 'Acciones',
            headerClassName: 'text-right',
            cellClassName: 'flex justify-end',
            render: (challenge) => {
              const actions: AdminRowAction[] = [];
              if (onEdit && (challenge.status === 'DRAFT' || challenge.status === 'OPEN')) {
                actions.push({
                  key: 'edit',
                  label: 'Editar reto',
                  icon: <Pencil size={14} aria-hidden="true" />,
                  onClick: () => onEdit(challenge),
                });
              }
              if (challenge.status === 'DRAFT' && onStatusChange) {
                actions.push({
                  key: 'open',
                  label: 'Abrir Reto',
                  icon: <Trophy size={14} />,
                  onClick: () => onStatusChange(challenge.id, 'OPEN'),
                });
              }
              if (challenge.status === 'OPEN' && onStatusChange) {
                actions.push({
                  key: 'close',
                  label: 'Cerrar reto',
                  icon: <Lock size={14} aria-hidden="true" />,
                  onClick: () => onStatusChange(challenge.id, 'CLOSED'),
                });
              }
              if (challenge.status === 'CLOSED' && onStatusChange) {
                actions.push({
                  key: 'archive',
                  label: 'Archivar Reto',
                  icon: <Eye size={14} />,
                  onClick: () => onStatusChange(challenge.id, 'ARCHIVED'),
                });
              }
              if (actions.length === 0) return null;
              return <AdminRowActions raised actions={actions} />;
            },
          },
        ];
    }
  }, [type, capabilities, onEdit, onView, onDelete, onChatWithAI, onStatusChange, isMutating]);

  // 2. Generate empty state and layout sizing
  const gridTemplateColumns = useMemo(() => {
    switch (type) {
      case 'users':
        return 'minmax(180px,1fr) minmax(220px,1.2fr) 140px 140px minmax(180px,1fr) 180px';
      case 'teams':
        return 'minmax(240px,1.5fr) 120px 130px minmax(180px,1fr) 220px';
      case 'projects':
        return '2fr 1fr 130px 120px 120px 210px';
      case 'innovation_lines':
        return '140px minmax(180px,1fr) minmax(220px,1.5fr) 170px';
      case 'events':
        return 'minmax(230px,0.9fr) minmax(190px,1.1fr) minmax(240px,1.8fr) 110px 90px';
      case 'roles':
        return '150px minmax(160px,1fr) minmax(220px,1.5fr) 110px 90px';
      case 'calls':
        return '2fr 1.2fr 80px 120px 120px 120px 110px 100px';
      case 'challenges':
        return '2fr 1.2fr 80px 120px 1.2fr 1.2fr 110px 100px';
    }
  }, [type]);

  const emptyState = useMemo(() => {
    switch (type) {
      case 'users':
        return (
          <Card className="flex min-h-[320px] flex-col items-center justify-center border border-[var(--border-subtle)] text-center">
            <div className="flex h-[64px] w-[64px] items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-brand-100)] text-[var(--color-brand-700)]">
              <Shield size={28} aria-hidden="true" />
            </div>
            <h2 className="mt-[var(--space-5)] text-xl font-black text-[var(--text-primary)]">Sin usuarios encontrados</h2>
            <p className="mt-[var(--space-2)] max-w-[520px] text-sm text-[var(--text-muted)]">
              Ajusta los filtros o crea un usuario institucional para empezar a administrar accesos.
            </p>
          </Card>
        );
      case 'teams':
        return (
          <AdminEmptyState
            icon={<UsersRound size={30} aria-hidden="true" />}
            title="No hay teams registrados"
            description="Crea un team para administrar colaboración institucional."
          />
        );
      case 'projects':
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
      case 'innovation_lines':
        return (
          <AdminEmptyState
            icon={<Layers3 size={30} aria-hidden="true" />}
            title="Aún no hay líneas registradas"
            description="Crea la primera línea para clasificar los proyectos institucionales."
          />
        );
      case 'events':
        return (
          <AdminEmptyState
            icon={<CalendarDays size={30} aria-hidden="true" />}
            title="Aún no hay eventos registrados"
            description="Crea el primer evento de innovación para empezar a gestionarlos."
          />
        );
      case 'roles':
        return (
          <AdminEmptyState
            icon={<Shield size={30} aria-hidden="true" />}
            title="Aún no hay roles registrados"
            description="Crea el primer rol institucional para asignarle permisos personalizados."
          />
        );
      case 'calls':
        return (
          <AdminEmptyState
            icon={<Megaphone size={30} aria-hidden="true" />}
            title="No se encontraron convocatorias"
            description="Intenta cambiar los filtros de búsqueda o crea una nueva convocatoria para comenzar."
          />
        );
      case 'challenges':
        return (
          <AdminEmptyState
            icon={<Trophy size={30} aria-hidden="true" />}
            title="No se encontraron retos"
            description="Intenta cambiar los filtros de búsqueda o crea un nuevo reto de innovación."
          />
        );
    }
  }, [type]);

  // 3. Pagination footer
  const footer = useMemo(() => {
    if (!pageInfo || !onPageChange) return undefined;
    
    let label = 'registros';
    if (type === 'users') label = 'usuarios';
    else if (type === 'teams') label = 'teams';
    else if (type === 'projects') label = 'proyectos';
    else if (type === 'roles') label = 'roles';
    else if (type === 'calls') label = 'convocatorias';
    else if (type === 'challenges') label = 'retos';

    return (
      <AdminDataTableFooter
        label={label}
        totalItems={pageInfo.totalElements}
        page={pageInfo.page}
        size={pageInfo.size}
        totalPages={pageInfo.totalPages}
        first={pageInfo.first}
        last={pageInfo.last}
        isLoading={isLoading || isMutating}
        variant={isCompact ? 'card' : 'table'}
        onPageChange={onPageChange}
        pageSizeOptions={pageSizeOptions}
        onSizeChange={onSizeChange}
      />
    );
  }, [pageInfo, onPageChange, isLoading, isMutating, isCompact, type, pageSizeOptions, onSizeChange]);

  // 4. Compact Card Renderer (Responsive View)
  const renderCompactItem = (item: any, index: number) => {
    if (type === 'users') {
      const isSelected = selectedUserId === item.id;
      return (
        <Card
          className={`space-y-[var(--space-4)] border transition-all duration-200 ${isSelected ? 'border-[var(--text-primary)] bg-[var(--surface-subtle)]/20 shadow-[var(--shadow-card)]' : 'border-[var(--border-subtle)] bg-[var(--surface-base)]'}`}
        >
          <div className="flex items-start justify-between gap-[var(--space-3)]">
            <div className="min-w-0">
              <p className="text-sm font-black text-[var(--text-primary)] break-words">{item.fullName}</p>
              <p className="text-xs text-[var(--text-muted)] break-all">{item.institutionalEmail}</p>
            </div>
            <AdminStatusBadge status={item.status} />
          </div>
          <div className="flex flex-wrap gap-[var(--space-2)]">
            <AdminUserTypeBadge userType={item.userType} />
            {item.roles.map((role: string) => <Badge key={role} variant="neutral">{role}</Badge>)}
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <UserRowActions 
              user={item} 
              capabilities={capabilities} 
              onView={handleUserViewDetail} 
              onEdit={onEdit} 
              onStatusChange={onStatusChange} 
            />
          </div>
        </Card>
      );
    }

    if (type === 'teams') {
      const tags = item.tags ?? [];

      return (
        <Card className="space-y-[var(--space-4)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-5)]">
          <div className="flex items-start justify-between gap-[var(--space-3)]">
            <div className="min-w-0">
              <p className="text-base font-black text-[var(--text-primary)] break-words">{item.name}</p>
            </div>
            <AdminStatusBadge status={item.status} fallbackStatus="ACTIVE" size="sm" />
          </div>
          <div className="flex flex-wrap items-center gap-[var(--space-2)] border-t border-[var(--border-subtle)] pt-[var(--space-3)] text-xs font-bold text-[var(--text-muted)]">
            <span>{item.campusCode || 'Sin Sede'}</span>
          </div>
          <div className="flex flex-wrap gap-[var(--space-2)]">
            {tags.map((tag: string) => (
              <Badge key={tag} variant="neutral" size="sm">
                {tag}
              </Badge>
            ))}
          </div>
          <div className="border-t border-[var(--border-subtle)] pt-[var(--space-3)]">
            <AdminRowActions
              onView={onView ? () => onView(item) : undefined}
              onEdit={onEdit ? () => onEdit(item) : undefined}
              onDelete={onDelete ? () => onDelete(item) : undefined}
            />
          </div>
        </Card>
      );
    }

    if (type === 'projects') {
      return (
        <Card className="space-y-4 border border-[var(--border-subtle)] bg-[var(--surface-base)] p-5 transition-all duration-200 hover:shadow-[var(--shadow-card)]">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-black leading-tight text-[var(--text-primary)] break-words">
                {item.name}
              </h3>
              <div className="shrink-0">
                <ProjectStatusSelect project={item} onStatusChange={onStatusChange} isMutating={isMutating} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-2 text-sm">
            {item.innovationLineId && (
              <Badge variant="neutral" className="text-xs font-bold">
                {getInnovationLineLabel(item.innovationLineId)}
              </Badge>
            )}
            <div className="ml-auto">
              <ProjectDates project={item} align="right" />
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-3" data-tour={index === 0 ? "admin.projects.row-actions" : undefined}>
            <AdminRowActions
              showLabels
              actions={[
                ...(onChatWithAI ? [{ key: 'ai', label: 'Consultar con IA', icon: <Sparkles size={14} aria-hidden="true" />, onClick: () => onChatWithAI(item) }] : []),
                ...(onView ? [{ key: 'view', label: 'Ver', icon: <Eye size={14} aria-hidden="true" />, onClick: () => onView(item) }] : []),
                ...(onEdit ? [{ key: 'edit', label: 'Editar', icon: <Pencil size={14} aria-hidden="true" />, onClick: () => onEdit(item) }] : []),
                ...(onDelete ? [{ key: 'delete', label: 'Eliminar', icon: <Trash2 size={14} aria-hidden="true" />, tone: 'danger' as const, onClick: () => setProjectToDelete(item) }] : []),
              ]}
            />
          </div>
        </Card>
      );
    }

    if (type === 'innovation_lines') {
      return (
        <Card className="space-y-[var(--space-3)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-4)]">
          <div className="flex items-start justify-between gap-[var(--space-3)]">
            <div className="min-w-0 flex-1">
              <span className="font-mono text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--color-accent-600)] break-all">
                {item.code}
              </span>
              <p className="mt-0.5 text-[length:var(--text-sm)] font-bold text-[var(--text-primary)] break-words">
                {item.name}
              </p>
            </div>
            <InnovationLineStatusBadge active={item.active} />
          </div>
          {item.description && (
            <p className="text-[length:var(--text-xs)] leading-relaxed text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-[var(--space-3)]">
              {item.description}
            </p>
          )}
          {onEdit && (
            <AdminRowActions showLabels align="end" actions={[{ key: 'edit', label: 'Editar línea', className: 'mentor-raised-action', icon: <Pencil size={14} aria-hidden="true" />, onClick: () => onEdit(item) }]} />
          )}
        </Card>
      );
    }

    if (type === 'events') {
      return (
        <Card className="space-y-[var(--space-3)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-4)]">
          <div className="flex items-start justify-between gap-[var(--space-3)]">
            <div className="min-w-0 flex-1">
              <Badge variant="role" size="sm" appearance="soft">{item.type || 'Evento'}</Badge>
              <p className="mt-1 text-[length:var(--text-sm)] font-bold text-[var(--text-primary)] break-words">
                {item.name}
              </p>
            </div>
            <InnovationLineStatusBadge active={item.active} />
          </div>
          {item.description && (
            <p className="text-[length:var(--text-xs)] leading-relaxed text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-[var(--space-3)]">
              {item.description}
            </p>
          )}
          <div className="border-t border-[var(--border-subtle)] pt-[var(--space-3)]">
            <AdminRowActions raised onEdit={onEdit ? () => onEdit(item) : undefined} />
          </div>
        </Card>
      );
    }

    if (type === 'roles') {
      return (
        <Card className="space-y-[var(--space-3)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-4)]">
          <div className="flex items-start justify-between gap-[var(--space-3)]">
            <div className="min-w-0 flex-1">
              <span className="font-mono text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--color-accent-600)] break-all">
                {item.code}
              </span>
              <p className="mt-0.5 text-[length:var(--text-sm)] font-bold text-[var(--text-primary)] break-words">
                {item.name}
              </p>
            </div>
            <InnovationLineStatusBadge active={item.active} />
          </div>
          {item.description && (
            <p className="text-[length:var(--text-xs)] leading-relaxed text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-[var(--space-3)]">
              {item.description}
            </p>
          )}
          <div className="border-t border-[var(--border-subtle)] pt-[var(--space-3)]">
            <AdminRowActions onEdit={onEdit ? () => onEdit(item) : undefined} />
          </div>
        </Card>
      );
    }

    return null;
  };

  // User detail state selectors
  const selectedUser = items.find(u => u.id === selectedUserId);

  return (
    <>
      <AdminDataTable
        items={items}
        columns={columns}
        getRowKey={(item, index) => item.id ?? item.code ?? index.toString()}
        gridTemplateColumns={gridTemplateColumns}
        footer={footer}
        isCompact={isCompact}
        renderCompactItem={renderCompactItem}
        isLoading={isLoading}
        emptyState={customEmptyState ?? emptyState}
        tourId={tourId}
        rowClassName={(item) => selectedUserId === item.id ? 'bg-[var(--surface-subtle)]/70' : ''}
        cardClassName={cn(
          type === 'teams' && 'overflow-visible',
          (type === 'users' || type === 'projects' || type === 'teams' || type === 'innovation_lines' || type === 'events' || type === 'calls' || type === 'challenges') && 'admin-list-table--raised',
        )}
      />

      {/* Nested overlay modals maintained inside self-contained AdminTable */}
      {type === 'users' && selectedUserId !== null && (
        <AdminDetailModal
          open={selectedUserId !== null}
          onOpenChange={(open) => {
            if (!open) {
              closeDetail();
            }
          }}
          type="user"
          isLoading={isDetailLoading}
          error={detailError}
          summary={selectedUser ?? null}
          detail={details ?? null}
        />
      )}

      {type === 'projects' && projectToDelete !== null && (
        <ConfirmationModal
          open={projectToDelete !== null}
          title="Eliminar proyecto"
          description={`Esta acción eliminará el proyecto "${projectToDelete?.name ?? ''}". No podrás revertirla después.`}
          confirmLabel="Eliminar"
          isConfirming={isMutating}
          onOpenChange={(open) => {
            if (!open) setProjectToDelete(null);
          }}
          onConfirm={handleConfirmProjectDelete}
        />
      )}
    </>
  );
}
