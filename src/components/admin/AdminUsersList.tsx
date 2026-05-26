import { useEffect, useState } from 'react';
import { Pencil, Shield } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import { Switch } from '../ui/Switch';
import { AdminStatusBadge, AdminUserTypeBadge } from './AdminStatusBadge';
import { useAuthStore } from '../../store/useAuthStore';
import * as usersApi from '../../features/admin/api/usersApi';
import type { UserStatus, UserSummary, UserDetail } from '../../features/admin/types';
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription } from '../ui/Modal';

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

function RowActions({ user, capabilities, onEdit, onStatusChange }: {
  user: UserSummary;
  capabilities: Capabilities;
  onEdit: (user: UserSummary) => void;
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

  const handleRowClick = async (userId: string) => {
    setSelectedUserId(userId);

    if (userDetails[userId]) return;

    setLoadingUserId(userId);
    try {
      let detail: UserDetail;
      if (!accessToken) {
        // Synthesize fallback detail for local mock mode
        const summary = users.find(u => u.id === userId);
        if (summary) {
          detail = {
            id: summary.id,
            firstName: summary.fullName.split(' ')[0] || '',
            lastName: summary.fullName.split(' ').slice(1).join(' ') || '',
            fullName: summary.fullName,
            institutionalEmail: summary.institutionalEmail,
            personalEmail: summary.institutionalEmail.replace('@tecsup.edu.pe', '@gmail.com'),
            phone: '+51 987 654 321',
            campusCode: summary.campusCode || 'LIMA',
            careerCode: 'Diseño y Desarrollo de Software',
            areaCode: 'Área de Innovación Tecnológica',
            userType: summary.userType,
            status: summary.status,
            provider: 'LOCAL',
            roles: summary.roles.map(code => ({ code, name: code === 'ADMIN' ? 'Administrador' : code === 'COORDINATOR' ? 'Coordinador' : code === 'TEACHER' ? 'Docente' : 'Participante', permissions: [] })),
            permissions: []
          };
        } else {
          throw new Error('User not found');
        }
      } else {
        detail = await usersApi.getUserById(accessToken, userId);
      }

      setUserDetails(prev => ({ ...prev, [userId]: detail }));
    } catch (error) {
      console.error("Error fetching user details:", error);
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
                  onClick={() => handleRowClick(user.id)}
                  className={`space-y-[var(--space-4)] border cursor-pointer transition-all duration-200 ${isSelected ? 'border-[var(--text-primary)] shadow-md bg-[var(--surface-subtle)]/20' : 'border-[var(--border-subtle)] bg-[var(--surface-base)]'}`}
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
                    <RowActions user={user} capabilities={capabilities} onEdit={onEdit} onStatusChange={onStatusChange} />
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
                  onClick={() => handleRowClick(user.id)}
                  className={`group grid grid-cols-[minmax(300px,1.35fr)_150px_160px_minmax(190px,1fr)_140px] items-center gap-[var(--space-5)] px-[var(--space-6)] py-[var(--space-5)] cursor-pointer transition-colors duration-[var(--duration-base)] hover:bg-[var(--surface-subtle)] ${isSelected ? 'bg-[var(--surface-subtle)]/70' : ''}`}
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
                    <RowActions user={user} capabilities={capabilities} onEdit={onEdit} onStatusChange={onStatusChange} />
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

      {/* User Details Modal Overlay */}
      <Modal open={selectedUserId !== null} onOpenChange={(open) => { if (!open) setSelectedUserId(null); }}>
        <ModalContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-[var(--surface-base)] text-[var(--text-primary)] border border-[var(--border-default)] p-6 rounded-[var(--radius-xl)] shadow-[var(--shadow-modal)]">
          <ModalHeader className="border-b border-[var(--border-subtle)] pb-4 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pr-12">
              <div className="flex items-center gap-4">
                <Avatar fallback={selectedUser ? initials(selectedUser.fullName) : ''} size="lg" className="h-14 w-14 text-lg font-bold" />
                <div>
                  <ModalTitle className="text-xl font-black text-[var(--text-primary)]">
                    {selectedUser?.fullName || 'Detalle de Usuario'}
                  </ModalTitle>
                  <ModalDescription className="text-sm text-[var(--text-muted)] mt-1">
                    {selectedUser?.institutionalEmail}
                  </ModalDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedUser && (
                  <>
                    <AdminUserTypeBadge userType={selectedUser.userType} />
                    <AdminStatusBadge status={selectedUser.status} />
                  </>
                )}
              </div>
            </div>
          </ModalHeader>

          {isDetailLoading ? (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          ) : details ? (
            <div className="space-y-6">
              {/* Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Card 1: Contact Info */}
                <div className="bg-[var(--surface-subtle)]/40 border border-[var(--border-subtle)] rounded-[var(--radius-lg)] p-5 space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
                    Información de Contacto
                  </h3>
                  <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                    <div>
                      <p className="font-bold text-[var(--text-muted)]">Nombres</p>
                      <p className="text-[var(--text-secondary)] font-medium mt-0.5">{details.firstName}</p>
                    </div>
                    <div>
                      <p className="font-bold text-[var(--text-muted)]">Apellidos</p>
                      <p className="text-[var(--text-secondary)] font-medium mt-0.5">{details.lastName}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="font-bold text-[var(--text-muted)]">Correo Personal</p>
                      <p className="text-[var(--text-secondary)] font-medium mt-0.5 break-all">
                        {details.personalEmail || <span className="italic text-[var(--text-muted)]">No registrado</span>}
                      </p>
                    </div>
                    <div>
                      <p className="font-bold text-[var(--text-muted)]">Teléfono</p>
                      <p className="text-[var(--text-secondary)] font-medium mt-0.5">
                        {details.phone || <span className="italic text-[var(--text-muted)]">No registrado</span>}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card 2: Academic Info */}
                <div className="bg-[var(--surface-subtle)]/40 border border-[var(--border-subtle)] rounded-[var(--radius-lg)] p-5 space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
                    Detalle Académico / Laboral
                  </h3>
                  <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                    <div>
                      <p className="font-bold text-[var(--text-muted)]">Sede</p>
                      <p className="text-[var(--text-secondary)] font-medium mt-0.5">
                        {details.campusCode || <span className="italic text-[var(--text-muted)]">No asignada</span>}
                      </p>
                    </div>
                    <div>
                      <p className="font-bold text-[var(--text-muted)]">Proveedor Acceso</p>
                      <p className="mt-0.5">
                        <span className="font-mono bg-[var(--surface-base)] border border-[var(--border-default)] px-1.5 py-0.5 rounded text-[10px] text-[var(--text-secondary)] font-semibold">
                          {details.provider}
                        </span>
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="font-bold text-[var(--text-muted)]">Carrera</p>
                      <p className="text-[var(--text-secondary)] font-medium mt-0.5">
                        {details.careerCode || <span className="italic text-[var(--text-muted)]">No asignada</span>}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="font-bold text-[var(--text-muted)]">Área / Departamento</p>
                      <p className="text-[var(--text-secondary)] font-medium mt-0.5">
                        {details.areaCode || <span className="italic text-[var(--text-muted)]">No asignado</span>}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Security & Roles */}
              <div className="bg-[var(--surface-subtle)]/40 border border-[var(--border-subtle)] rounded-[var(--radius-lg)] p-5 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
                  Auditoría de Acceso y Roles
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-3">
                    <div>
                      <p className="font-bold text-[var(--text-muted)]">ID Único de Base de Datos</p>
                      <p className="font-mono text-[10px] bg-[var(--surface-base)] border border-[var(--border-default)] px-2 py-1 rounded mt-1 text-[var(--text-secondary)] break-all select-all">
                        {details.id}
                      </p>
                    </div>
                    <div>
                      <p className="font-bold text-[var(--text-muted)]">Último Login</p>
                      <p className="text-[var(--text-secondary)] font-medium mt-0.5">
                        {details.lastLoginAt ? new Date(details.lastLoginAt).toLocaleString() : <span className="italic text-[var(--text-muted)]">Nunca ha ingresado</span>}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="font-bold text-[var(--text-muted)] mb-2">Roles Asignados</p>
                    <div className="flex flex-wrap gap-2">
                      {details.roles?.map((r) => (
                        <div key={r.code} className="text-[11px] font-semibold bg-[var(--color-brand-500)] text-[var(--color-text-inverse)] px-3 py-1 rounded-[var(--radius-sm)] flex items-center justify-between gap-2 shadow-[var(--shadow-xs)]" title={r.permissions.join(', ')}>
                          <span>{r.name}</span>
                          <span className="bg-[var(--surface-base)] text-[var(--text-primary)] px-1.5 py-0.2 rounded-full text-[9px] font-black">
                            {r.permissions.length} perm.
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-red-500 font-semibold text-center py-6">No se pudo cargar el detalle del usuario.</p>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}
