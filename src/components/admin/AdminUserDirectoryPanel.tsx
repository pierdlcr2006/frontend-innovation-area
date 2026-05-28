import { Activity, CheckCircle2, RefreshCw, Search } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Skeleton } from '../ui/Skeleton';
import { AdminEmptyState } from './AdminEmptyState';
import { AdminStatusBadge, AdminUserTypeBadge } from './AdminStatusBadge';
import type { UserSummary } from '../../features/admin/types';

type AdminUserDirectoryPanelProps = {
  users: UserSummary[];
  activeUsersCount: number;
  disabledUsersCount: number;
  activeTab: 'active' | 'disabled';
  expandedItemId: string | null;
  isLoading: boolean;
  isUpdating: string | null;
  searchQuery: string;
  onRefresh: () => void;
  onSearchChange: (value: string) => void;
  onTabChange: (tab: 'active' | 'disabled') => void;
  onExpand: (userId: string | null) => void;
  onStatusChange: (userId: string, nextStatus: 'ACTIVE' | 'DISABLED') => void;
};

function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('');
}

function UserRow({
  user,
  isExpanded,
  isProcessing,
  onExpand,
  onStatusChange,
}: {
  user: UserSummary;
  isExpanded: boolean;
  isProcessing: boolean;
  onExpand: () => void;
  onStatusChange: (status: 'ACTIVE' | 'DISABLED') => void;
}) {
  const nextStatus = user.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';

  return (
    <Card className={`overflow-hidden border p-0 transition-all duration-200 ${isExpanded ? 'border-[var(--text-primary)] shadow-[var(--shadow-card)]' : 'border-[var(--border-subtle)] hover:shadow-[var(--shadow-card)]'}`}>
      <Button
        type="button"
        variant="ghost"
        onClick={onExpand}
        className="h-auto w-full justify-between rounded-none px-[var(--space-4)] py-[var(--space-4)] normal-case tracking-normal"
      >
        <span className="flex min-w-0 items-center gap-[var(--space-3)] text-left">
          <Avatar fallback={initials(user.fullName)} size="sm" className="border-none" />
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-[var(--space-2)]">
              <span className="truncate text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">
                {user.fullName}
              </span>
              <AdminUserTypeBadge userType={user.userType} />
              <AdminStatusBadge status={user.status} />
            </span>
            <span className="mt-0.5 block truncate text-[length:var(--text-xs)] text-[var(--text-muted)]">
              {user.institutionalEmail}
            </span>
          </span>
        </span>
      </Button>

      {isExpanded && (
        <div className="space-y-[var(--space-3)] border-t border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40 px-[var(--space-5)] py-[var(--space-4)] text-[length:var(--text-sm)] text-[var(--text-secondary)]">
          <div className="grid grid-cols-1 gap-[var(--space-2)] font-medium md:grid-cols-2">
            <p><span className="font-bold text-[var(--text-muted)]">Identificador BD:</span> <span className="font-mono text-[length:var(--text-xs)]">{user.id}</span></p>
            <p><span className="font-bold text-[var(--text-muted)]">Correo Institucional:</span> {user.institutionalEmail}</p>
            <p><span className="font-bold text-[var(--text-muted)]">Estado Actual:</span> {user.status}</p>
            <p><span className="font-bold text-[var(--text-muted)]">Roles Asignados:</span> {user.roles?.join(', ') || 'Ninguno'}</p>
            {user.campusCode && <p><span className="font-bold text-[var(--text-muted)]">Sede Académica:</span> {user.campusCode}</p>}
          </div>
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outlined"
              size="sm"
              onClick={() => onStatusChange(nextStatus)}
              disabled={isProcessing}
              className={`h-10 rounded-[var(--radius-md)] text-[length:var(--text-xs)] ${user.status === 'ACTIVE' ? 'border-[var(--color-danger)] text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]' : 'border-[var(--color-success)] text-[var(--color-success)] hover:bg-[var(--color-success-bg)]'}`}
            >
              {user.status === 'ACTIVE' ? 'Desactivar' : 'Activar'}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

export function AdminUserDirectoryPanel({
  users,
  activeUsersCount,
  disabledUsersCount,
  activeTab,
  expandedItemId,
  isLoading,
  isUpdating,
  searchQuery,
  onRefresh,
  onSearchChange,
  onTabChange,
  onExpand,
  onStatusChange,
}: AdminUserDirectoryPanelProps) {
  return (
    <section className="space-y-[var(--space-4)]">
      <div className="flex flex-col justify-between gap-[var(--space-3)] border-b border-[var(--border-subtle)] pb-[var(--space-3)] sm:flex-row sm:items-center">
        <div className="flex items-center gap-[var(--space-2)]">
          <Activity size={18} className="text-[var(--text-primary)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
            Resumen de Usuarios
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
            className="ml-1 h-9 w-9 rounded-[var(--radius-md)] p-0 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            title="Actualizar consola"
          >
            <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} aria-hidden="true" />
          </Button>
        </div>

        <div className="flex items-center self-start rounded-full bg-[var(--surface-subtle)] p-0.5 text-[length:var(--text-xs)] sm:self-auto">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onTabChange('active')}
            className={`h-9 rounded-full px-[var(--space-3)] normal-case tracking-normal ${activeTab === 'active' ? 'bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
          >
            Usuarios Activos ({activeUsersCount})
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onTabChange('disabled')}
            className={`h-9 rounded-full px-[var(--space-3)] normal-case tracking-normal ${activeTab === 'disabled' ? 'bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
          >
            Usuarios Deshabilitados ({disabledUsersCount})
          </Button>
        </div>
      </div>

      <Input
        type="text"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Filtrar por nombre, correo institucional o rol..."
        icon={<Search size={16} aria-hidden="true" />}
        iconClassName="text-[var(--text-muted)]"
        className="h-11 border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] placeholder:text-[var(--text-muted)]"
      />

      {isLoading ? (
        <div className="space-y-[var(--space-2)]">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : users.length === 0 ? (
        <AdminEmptyState
          icon={<CheckCircle2 size={24} aria-hidden="true" />}
          title="Todo al día"
          description={`No hay usuarios ${activeTab === 'active' ? 'activos' : 'deshabilitados'} en este momento.`}
          minHeightClassName="min-h-[240px]"
        />
      ) : (
        <div className="flex flex-col gap-[var(--space-2)]">
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              isExpanded={expandedItemId === user.id}
              isProcessing={isUpdating === user.id}
              onExpand={() => onExpand(expandedItemId === user.id ? null : user.id)}
              onStatusChange={(status) => onStatusChange(user.id, status)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
