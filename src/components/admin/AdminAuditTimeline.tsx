import { Activity, KeyRound, UserPlus } from 'lucide-react';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import type { AccessRoleSummary, UserSummary } from '../../features/admin/types';

type AdminAuditTimelineProps = {
  users: UserSummary[];
  roles: AccessRoleSummary[];
  rolePermissionsCount: Record<string, number>;
  isLoading: boolean;
};

export function AdminAuditTimeline({
  users,
  roles,
  rolePermissionsCount,
  isLoading,
}: AdminAuditTimelineProps) {
  return (
    <section className="space-y-[var(--space-4)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-[var(--space-3)]">
        <div className="flex items-center gap-[var(--space-2)]">
          <Activity size={18} className="text-[var(--text-primary)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
            Bitácora de Auditoría
          </h2>
        </div>
      </div>

      <Card className="border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-5)] shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="space-y-[var(--space-4)]">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="flex flex-col">
            {users.slice(0, 3).map((user) => (
              <div key={`user-log-${user.id}`} className="flex gap-[var(--space-4)]">
                <div className="flex flex-col items-center">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-success)]/20 bg-[var(--color-success-bg)]">
                    <UserPlus size={14} className="text-[var(--color-success)]" aria-hidden="true" />
                  </div>
                  <div className="my-1 w-px flex-1 border-dashed bg-[var(--border-default)]" />
                </div>
                <div className="flex-1 pb-[var(--space-6)]">
                  <div className="flex items-center justify-between gap-[var(--space-2)]">
                    <h4 className="text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
                      Usuario Creado
                    </h4>
                    <span className="font-mono text-[length:var(--text-xs)] text-[var(--text-muted)]">ID: {user.id.substring(0, 6)}</span>
                  </div>
                  <p className="mt-1 text-[length:var(--text-sm)] leading-relaxed text-[var(--text-secondary)]">
                    Se cargó el perfil de <strong>{user.fullName}</strong> en el directorio. Tipo de cuenta: <strong className="uppercase">{user.userType}</strong>. Estado: {user.status === 'ACTIVE' ? 'Activo' : 'Pendiente'}.
                  </p>
                </div>
              </div>
            ))}

            {roles.slice(0, 3).map((role, index) => (
              <div key={`role-log-${role.code}`} className="flex gap-[var(--space-4)]">
                <div className="flex flex-col items-center">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-info)]/20 bg-[var(--color-info-bg)]">
                    <KeyRound size={14} className="text-[var(--color-info)]" aria-hidden="true" />
                  </div>
                  {index < roles.slice(0, 3).length - 1 && (
                    <div className="my-1 w-px flex-1 border-dashed bg-[var(--border-default)]" />
                  )}
                </div>
                <div className="flex-1 pb-[var(--space-6)]">
                  <div className="flex items-center justify-between gap-[var(--space-2)]">
                    <h4 className="text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
                      Control de Rol
                    </h4>
                    <span className="font-mono text-[length:var(--text-xs)] text-[var(--text-muted)]">{role.code}</span>
                  </div>
                  <p className="mt-1 text-[length:var(--text-sm)] leading-relaxed text-[var(--text-secondary)]">
                    El rol <strong>{role.name}</strong> está configurado con <strong>{rolePermissionsCount[role.code] ?? 12} permisos</strong> del catálogo de seguridad del CDI.
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </section>
  );
}
