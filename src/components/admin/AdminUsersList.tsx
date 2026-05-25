import { Pencil, Shield, ToggleLeft, ToggleRight } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import { AdminStatusBadge, AdminUserTypeBadge } from './AdminStatusBadge';
import type { UserStatus, UserSummary } from '../../features/admin/types';

type Capabilities = {
  canUpdate: boolean;
  canDisable: boolean;
};

interface AdminUsersListProps {
  users: UserSummary[];
  isLoading: boolean;
  isCompact: boolean;
  capabilities: Capabilities;
  onEdit: (user: UserSummary) => void;
  onStatusChange: (userId: string, status: UserStatus) => void;
}

function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('');
}

function nextStatus(status: UserStatus): UserStatus {
  return status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
}

function LoadingRows({ isCompact }: { isCompact: boolean }) {
  return (
    <div className="space-y-[var(--space-3)]">
      {Array.from({ length: isCompact ? 4 : 6 }, (_, index) => (
        <Skeleton key={index} className="h-[86px] rounded-[var(--radius-lg)]" />
      ))}
    </div>
  );
}

function EmptyUsers() {
  return (
    <Card className="flex min-h-[320px] flex-col items-center justify-center border border-[var(--border-subtle)] text-center">
      <div className="flex h-[64px] w-[64px] items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-brand-100)] text-[var(--color-brand-700)]">
        <Shield size={28} aria-hidden="true" />
      </div>
      <h2 className="mt-[var(--space-5)] text-[var(--text-xl)] font-black text-[var(--text-primary)]">Sin usuarios encontrados</h2>
      <p className="mt-[var(--space-2)] max-w-[520px] text-[var(--text-sm)] text-[var(--text-muted)]">
        Ajusta los filtros o crea un usuario institucional para empezar a administrar accesos.
      </p>
    </Card>
  );
}

function RowActions({ user, capabilities, onEdit, onStatusChange }: {
  user: UserSummary;
  capabilities: Capabilities;
  onEdit: (user: UserSummary) => void;
  onStatusChange: (userId: string, status: UserStatus) => void;
}) {
  const target = nextStatus(user.status);

  return (
    <div className="flex items-center gap-[var(--space-2)]">
      <Button type="button" variant="ghost" size="sm" disabled={!capabilities.canUpdate} onClick={() => onEdit(user)} aria-label="Editar usuario" className="min-h-[44px] min-w-[44px] px-[var(--space-3)]">
        <Pencil size={16} aria-hidden="true" />
      </Button>
      <Button type="button" variant="ghost" size="sm" disabled={!capabilities.canDisable} onClick={() => onStatusChange(user.id, target)} aria-label="Cambiar estado" className="min-h-[44px] min-w-[44px] px-[var(--space-3)]">
        {user.status === 'ACTIVE' ? <ToggleRight size={18} aria-hidden="true" /> : <ToggleLeft size={18} aria-hidden="true" />}
      </Button>
    </div>
  );
}

function UserIdentity({ user }: { user: UserSummary }) {
  return (
    <div className="flex min-w-0 items-center gap-[var(--space-3)]">
      <Avatar fallback={initials(user.fullName)} size="md" />
      <div className="min-w-0">
        <p className="truncate text-[var(--text-base)] font-black text-[var(--text-primary)]">{user.fullName}</p>
        <p className="truncate text-[var(--text-sm)] text-[var(--text-muted)]">{user.institutionalEmail}</p>
      </div>
    </div>
  );
}

export function AdminUsersList({ users, isLoading, isCompact, capabilities, onEdit, onStatusChange }: AdminUsersListProps) {
  if (isLoading) return <LoadingRows isCompact={isCompact} />;
  if (users.length === 0) return <EmptyUsers />;

  if (isCompact) {
    return (
      <div className="grid grid-cols-1 gap-[var(--space-4)]">
        {users.map((user) => (
          <Card key={user.id} className="space-y-[var(--space-4)] border border-[var(--border-subtle)]">
            <div className="flex items-start justify-between gap-[var(--space-3)]">
              <UserIdentity user={user} />
              <AdminStatusBadge status={user.status} />
            </div>
            <div className="flex flex-wrap gap-[var(--space-2)]">
              <AdminUserTypeBadge userType={user.userType} />
              {user.roles.map((role) => <Badge key={role} variant="neutral">{role}</Badge>)}
            </div>
            <RowActions user={user} capabilities={capabilities} onEdit={onEdit} onStatusChange={onStatusChange} />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <Card className="overflow-hidden border border-[var(--border-subtle)] p-0">
      <div className="grid grid-cols-[minmax(260px,1.4fr)_150px_150px_minmax(180px,1fr)_120px] gap-[var(--space-4)] border-b border-[var(--border-subtle)] px-[var(--space-5)] py-[var(--space-3)] text-[var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
        <span>Usuario</span><span>Tipo</span><span>Estado</span><span>Roles</span><span>Acciones</span>
      </div>
      {users.map((user) => (
        <div key={user.id} className="grid grid-cols-[minmax(260px,1.4fr)_150px_150px_minmax(180px,1fr)_120px] items-center gap-[var(--space-4)] border-b border-[var(--border-subtle)] px-[var(--space-5)] py-[var(--space-4)] last:border-b-0">
          <UserIdentity user={user} />
          <AdminUserTypeBadge userType={user.userType} />
          <AdminStatusBadge status={user.status} />
          <div className="flex flex-wrap gap-[var(--space-2)]">{user.roles.map((role) => <Badge key={role} variant="neutral">{role}</Badge>)}</div>
          <RowActions user={user} capabilities={capabilities} onEdit={onEdit} onStatusChange={onStatusChange} />
        </div>
      ))}
    </Card>
  );
}
