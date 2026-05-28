import { Eye, Pencil, Trash2, UsersRound } from 'lucide-react';
import { AdminDataTable, type AdminDataTableColumn } from '../ui/AdminDataTable';
import { AdminDataTableFooter } from '../ui/AdminDataTableFooter';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { AdminEmptyState } from './AdminEmptyState';
import { AdminRowActions } from './AdminRowActions';
import type { AdminTeamSummary, PageResponse } from '../../features/admin/types';

type AdminTeamsListProps = {
  teams: AdminTeamSummary[];
  pageInfo: PageResponse<AdminTeamSummary>;
  isLoading: boolean;
  isCompact: boolean;
  isMutating: boolean;
  onPageChange: (page: number) => void;
  onView: (team: AdminTeamSummary) => void;
  onEdit: (team: AdminTeamSummary) => void;
  onDelete: (team: AdminTeamSummary) => void;
};

function TeamStatusBadge({ status }: { status?: string | null }) {
  const normalized = (status ?? 'ACTIVE').toUpperCase();
  const variant = normalized === 'ACTIVE' ? 'success' : normalized === 'INACTIVE' ? 'neutral' : normalized === 'ARCHIVED' ? 'warning' : 'danger';

  return (
    <Badge variant={variant} size="sm">
      {normalized}
    </Badge>
  );
}

function TeamTags({ tags = [] }: { tags?: string[] }) {
  if (!tags.length) return <span className="text-xs italic text-[var(--text-muted)]">Sin tags</span>;

  return (
    <div className="flex flex-wrap gap-[var(--space-2)]">
      {tags.slice(0, 3).map((tag) => (
        <Badge key={tag} variant="neutral" size="sm" className="bg-[var(--surface-subtle)] text-[var(--text-secondary)]">
          {tag}
        </Badge>
      ))}
      {tags.length > 3 && <Badge variant="neutral" size="sm">+{tags.length - 3}</Badge>}
    </div>
  );
}

function TeamActions({ team, onView, onEdit, onDelete }: {
  team: AdminTeamSummary;
  onView: (team: AdminTeamSummary) => void;
  onEdit: (team: AdminTeamSummary) => void;
  onDelete: (team: AdminTeamSummary) => void;
}) {
  return (
    <AdminRowActions
      actions={[
        { key: 'view', label: 'Ver detalle de team', icon: <Eye size={15} aria-hidden="true" />, onClick: () => onView(team) },
        { key: 'edit', label: 'Editar team', icon: <Pencil size={15} aria-hidden="true" />, onClick: () => onEdit(team) },
        { key: 'delete', label: 'Eliminar team', icon: <Trash2 size={15} aria-hidden="true" />, tone: 'danger', onClick: () => onDelete(team) },
      ]}
    />
  );
}

function EmptyTeams() {
  return (
    <AdminEmptyState
      icon={<UsersRound size={30} aria-hidden="true" />}
      title="No hay teams registrados"
      description="Crea un team para administrar colaboración institucional."
    />
  );
}

export function AdminTeamsList({
  teams,
  pageInfo,
  isLoading,
  isCompact,
  isMutating,
  onPageChange,
  onView,
  onEdit,
  onDelete,
}: AdminTeamsListProps) {
  const columns: AdminDataTableColumn<AdminTeamSummary>[] = [
    {
      key: 'team',
      header: 'Team',
      render: (team) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-black text-[var(--text-primary)]">{team.name}</p>
          <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">{team.description || 'Sin descripción registrada.'}</p>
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
      render: (team) => <TeamStatusBadge status={team.status} />,
    },
    {
      key: 'tags',
      header: 'Tags',
      render: (team) => <TeamTags tags={team.tags} />,
    },
    {
      key: 'actions',
      header: 'Acción',
      headerClassName: 'text-right',
      render: (team) => <TeamActions team={team} onView={onView} onEdit={onEdit} onDelete={onDelete} />,
    },
  ];

  return (
    <AdminDataTable
      items={teams}
      columns={columns}
      getRowKey={(team) => team.id}
      gridTemplateColumns="minmax(240px,1.5fr) 120px 130px minmax(180px,1fr) 170px"
      footer={(
        <AdminDataTableFooter
          label="teams"
          totalItems={pageInfo.totalElements}
          page={pageInfo.page}
          size={pageInfo.size}
          totalPages={pageInfo.totalPages}
          first={pageInfo.first}
          last={pageInfo.last}
          isLoading={isLoading || isMutating}
          variant={isCompact ? 'card' : 'table'}
          onPageChange={onPageChange}
        />
      )}
      isCompact={isCompact}
      renderCompactItem={(team) => (
        <Card className="space-y-[var(--space-4)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-5)]">
          <div className="flex items-start justify-between gap-[var(--space-3)]">
            <div className="min-w-0">
              <p className="truncate text-base font-black text-[var(--text-primary)]">{team.name}</p>
              <p className="mt-1 line-clamp-2 text-sm text-[var(--text-muted)]">{team.description || 'Sin descripción registrada.'}</p>
            </div>
            <TeamStatusBadge status={team.status} />
          </div>
          <div className="flex flex-wrap items-center gap-[var(--space-2)] border-t border-[var(--border-subtle)] pt-[var(--space-3)] text-xs font-bold text-[var(--text-muted)]">
            <span>{team.campusCode || 'Sin sede'}</span>
          </div>
          <TeamTags tags={team.tags} />
          <div className="border-t border-[var(--border-subtle)] pt-[var(--space-3)]">
            <TeamActions team={team} onView={onView} onEdit={onEdit} onDelete={onDelete} />
          </div>
        </Card>
      )}
      isLoading={isLoading}
      loadingRows={isCompact ? 4 : pageInfo.size}
      emptyState={<EmptyTeams />}
    />
  );
}
