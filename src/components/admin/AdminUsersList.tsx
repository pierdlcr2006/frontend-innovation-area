import { useEffect, useState } from 'react';
import { Eye, Pencil, Shield } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import { Switch } from '../ui/Switch';
import { AdminStatusBadge, AdminUserTypeBadge } from './AdminStatusBadge';
import { AdminUserDetailModal } from './AdminUserDetailModal';
import { useAuthStore } from '../../store/useAuthStore';
import * as usersApi from '../../features/admin/api/usersApi';
import type { UserStatus, UserSummary, UserDetail } from '../../features/admin/types';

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
  onStatusChange: (userId: string, status: UserStatus) => Promise<void> | void;
  pageInfo: {
    totalElements: number;
    totalPages: number;
    page: number;
    size: number;
    first: boolean;
    last: boolean;
  };
  onPageChange: (page: number) => void;
}

function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('');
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
      <h2 className="mt-[var(--space-5)] text-xl font-black text-[var(--text-primary)]">Sin usuarios encontrados</h2>
      <p className="mt-[var(--space-2)] max-w-[520px] text-sm text-[var(--text-muted)]">
        Ajusta los filtros o crea un usuario institucional para empezar a administrar accesos.
      </p>
    </Card>
  );
}

function RowActions({ user, capabilities, onView, onEdit, onStatusChange }: {
  user: UserSummary;
  capabilities: Capabilities;
  onEdit: (user: UserSummary) => void;
  onView: (user: UserSummary) => void;
  onStatusChange: (userId: string, status: UserStatus) => Promise<void> | void;
}) {
  const [visualActive, setVisualActive] = useState(user.status === 'ACTIVE');
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    setVisualActive(user.status === 'ACTIVE');
  }, [user.status]);

  const handleToggle = async () => {
    if (isPending) return;

    const previous = visualActive;
    const target = previous ? 'DISABLED' : 'ACTIVE';
    setVisualActive(!previous);
    setIsPending(true);

    try {
      await onStatusChange(user.id, target);
    } catch {
      setVisualActive(previous);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="flex items-center justify-end gap-[var(--space-2)]">
      <Button type="button" variant="ghost" size="sm" onClick={() => onView(user)} aria-label="Ver detalle de usuario" className="min-h-[44px] min-w-[44px] rounded-full bg-[var(--surface-subtle)] px-[var(--space-3)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-brand-100)]">
        <Eye size={16} aria-hidden="true" />
      </Button>
      <Button type="button" variant="ghost" size="sm" disabled={!capabilities.canUpdate} onClick={() => onEdit(user)} aria-label="Editar usuario" className="min-h-[44px] min-w-[44px] rounded-full bg-[var(--surface-subtle)] px-[var(--space-3)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-brand-100)]">
        <Pencil size={16} aria-hidden="true" />
      </Button>
      <div className="flex min-h-[44px] items-center px-1">
        <Switch
          checked={visualActive}
          onChange={handleToggle}
          disabled={!capabilities.canDisable || isPending}
          id={`user-status-${user.id}`}
        />
      </div>
    </div>
  );
}

function UserIdentity({ user }: { user: UserSummary }) {
  return (
    <div className="flex min-w-0 items-center gap-[var(--space-4)]">
      <Avatar fallback={initials(user.fullName)} size="md" />
      <div className="min-w-0">
        <p className="truncate text-sm font-black text-[var(--text-primary)]">{user.fullName}</p>
        <p className="truncate text-xs text-[var(--text-muted)]">{user.institutionalEmail}</p>
      </div>
    </div>
  );
}

export function AdminUsersList({
  users,
  isLoading,
  isCompact,
  capabilities,
  onEdit,
  onStatusChange,
  pageInfo,
  onPageChange,
}: AdminUsersListProps) {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [userDetails, setUserDetails] = useState<Record<string, UserDetail>>({});
  const [loadingUserId, setLoadingUserId] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);

  const handleViewDetail = async (user: UserSummary) => {
    setSelectedUserId(user.id);
    setDetailError(null);

    if (userDetails[user.id]) return;

    if (!accessToken) {
      setDetailError('Sesión no disponible para consultar el detalle del usuario.');
      return;
    }

    setLoadingUserId(user.id);
    try {
      const detail = await usersApi.getUserById(accessToken, user.id);
      setUserDetails(prev => ({ ...prev, [user.id]: detail }));
    } catch (error) {
      setDetailError(error instanceof Error ? error.message : 'No se pudo cargar el detalle del usuario.');
    } finally {
      setLoadingUserId(null);
    }
  };

  if (isLoading) return <LoadingRows isCompact={isCompact} />;
  if (users.length === 0) return <EmptyUsers />;

  const selectedUser = users.find(u => u.id === selectedUserId);
  const details = selectedUserId ? userDetails[selectedUserId] : null;
  const isDetailLoading = selectedUserId ? loadingUserId === selectedUserId : false;

  const startRange = pageInfo.totalElements === 0 ? 0 : pageInfo.page * pageInfo.size + 1;
  const endRange = Math.min((pageInfo.page + 1) * pageInfo.size, pageInfo.totalElements);

  return (
    <>
      {isCompact ? (
        <div className="flex flex-col gap-[var(--space-4)]">
          <div className="grid grid-cols-1 gap-[var(--space-4)]">
            {users.map((user) => {
              const isSelected = selectedUserId === user.id;

              return (
                <Card 
                  key={user.id} 
                  className={`space-y-[var(--space-4)] border transition-all duration-200 ${isSelected ? 'border-[var(--text-primary)] shadow-[var(--shadow-card)] bg-[var(--surface-subtle)]/20' : 'border-[var(--border-subtle)] bg-[var(--surface-base)]'}`}
                >
                  <div className="flex items-start justify-between gap-[var(--space-3)]">
                    <UserIdentity user={user} />
                    <AdminStatusBadge status={user.status} />
                  </div>
                  <div className="flex flex-wrap gap-[var(--space-2)]">
                    <AdminUserTypeBadge userType={user.userType} />
                    {user.roles.map((role) => <Badge key={role} variant="neutral">{role}</Badge>)}
                  </div>

                  <div onClick={(e) => e.stopPropagation()}>
                    <RowActions user={user} capabilities={capabilities} onView={handleViewDetail} onEdit={onEdit} onStatusChange={onStatusChange} />
                  </div>
                </Card>
              );
            })}
          </div>

          <Card className="flex flex-col gap-[var(--space-3)] rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs font-bold text-[var(--text-muted)] text-center sm:text-left">
              {pageInfo.totalElements} registros · Página {pageInfo.page + 1} de {pageInfo.totalPages}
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
      ) : (
        <Card className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-0 shadow-[var(--shadow-card)]">
          <div className="grid grid-cols-[minmax(300px,1.35fr)_150px_160px_minmax(190px,1fr)_140px] items-center gap-[var(--space-5)] bg-[var(--color-brand-500)] px-[var(--space-6)] py-[var(--space-4)] text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--color-text-inverse)]" style={{ color: 'var(--text-inverse)' }}>
            <span className="text-[var(--color-text-inverse)]" style={{ color: 'var(--text-inverse)' }}>Usuario</span>
            <span className="text-center text-[var(--color-text-inverse)]" style={{ color: 'var(--text-inverse)' }}>Tipo</span>
            <span className="text-center text-[var(--color-text-inverse)]" style={{ color: 'var(--text-inverse)' }}>Estado</span>
            <span className="text-[var(--color-text-inverse)]" style={{ color: 'var(--text-inverse)' }}>Roles</span>
            <span className="text-right text-[var(--color-text-inverse)]" style={{ color: 'var(--text-inverse)' }}>Acciones</span>
          </div>
          {users.map((user) => {
            const isSelected = selectedUserId === user.id;

            return (
              <div key={user.id} className="border-b border-[var(--border-subtle)] last:border-b-0">
                {/* Grid Row */}
                <div 
                  className={`group grid grid-cols-[minmax(300px,1.35fr)_150px_160px_minmax(190px,1fr)_180px] items-center gap-[var(--space-5)] px-[var(--space-6)] py-[var(--space-5)] transition-colors duration-[var(--duration-base)] hover:bg-[var(--surface-subtle)] ${isSelected ? 'bg-[var(--surface-subtle)]/70' : ''}`}
                >
                  <UserIdentity user={user} />
                  <div className="flex justify-center"><AdminUserTypeBadge userType={user.userType} /></div>
                  <div className="flex justify-center"><AdminStatusBadge status={user.status} /></div>
                  <div className="flex flex-wrap gap-[var(--space-2)]">
                    {user.roles.map((role) => (
                      <Badge key={role} variant="neutral" className="bg-[var(--surface-subtle)] shadow-[var(--shadow-xs)] group-hover:bg-[var(--surface-base)]">
                        {role}
                      </Badge>
                    ))}
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    <RowActions user={user} capabilities={capabilities} onView={handleViewDetail} onEdit={onEdit} onStatusChange={onStatusChange} />
                  </div>
                </div>
              </div>
            );
          })}
          <div className="flex flex-col gap-[var(--space-3)] border-t border-[var(--border-default)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-between bg-[var(--surface-subtle)]/30">
            <div className="text-xs font-bold text-[var(--text-muted)]">
              Mostrando <span className="font-black text-[var(--text-primary)]">{startRange}</span> - <span className="font-black text-[var(--text-primary)]">{endRange}</span> de <span className="font-black text-[var(--text-primary)]">{pageInfo.totalElements}</span> registros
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
        </Card>
      )}

      <AdminUserDetailModal
        open={selectedUserId !== null}
        summary={selectedUser ?? null}
        detail={details ?? null}
        isLoading={isDetailLoading}
        error={detailError}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedUserId(null);
            setDetailError(null);
          }
        }}
      />
    </>
  );
}
