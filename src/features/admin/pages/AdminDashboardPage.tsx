import { useNavigate } from 'react-router-dom';
import { Activity, Gauge, KeyRound, ShieldCheck, UsersRound } from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { AdminMetricCard } from '../../../components/admin/AdminMetricCard';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { USER_MANAGEMENT_PERMISSIONS } from '../../../lib/roles';
import { useAuthStore } from '../../../store/useAuthStore';

function hasPermission(permissions: string[], permission: string) {
  return permissions.includes(permission);
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const session = useAuthStore((state) => state.session);
  const permissions = session?.user.permissions ?? [];
  const canReadUsers = hasPermission(permissions, USER_MANAGEMENT_PERMISSIONS.read);
  const canCreateUsers = hasPermission(permissions, USER_MANAGEMENT_PERMISSIONS.create);
  const canAssignRoles = hasPermission(permissions, USER_MANAGEMENT_PERMISSIONS.assignRole);

  return (
    <PageWrapper
      breadcrumbs={[{ label: 'Administrador' }, { label: 'Dashboard', active: true }]}
      title="Dashboard administrador"
      subtitle="Control institucional de accesos y usuarios"
      titleIcon={<Gauge size={32} aria-hidden="true" />}
      action={
        <div className="flex flex-col gap-[var(--space-3)] sm:flex-row">
          <Button variant="outlined" type="button" onClick={() => navigate('/admin/access')}>
            <KeyRound size={17} aria-hidden="true" />
            Roles y permisos
          </Button>
          <Button variant="navy" type="button" onClick={() => navigate('/admin/users')}>
            <UsersRound size={17} aria-hidden="true" />
            Gestión de usuarios
          </Button>
        </div>
      }
    >
      <section className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Módulo" value="Activo" detail="User Management disponible" icon={<Activity size={24} aria-hidden="true" />} />
        <AdminMetricCard label="Lectura" value={canReadUsers ? 'ON' : 'OFF'} detail="Permiso USER_READ" icon={<UsersRound size={24} aria-hidden="true" />} />
        <AdminMetricCard label="Creación" value={canCreateUsers ? 'ON' : 'OFF'} detail="Permiso USER_CREATE" icon={<ShieldCheck size={24} aria-hidden="true" />} />
        <AdminMetricCard label="Roles" value={canAssignRoles ? 'ON' : 'OFF'} detail="Permiso ROLE_ASSIGN" icon={<ShieldCheck size={24} aria-hidden="true" />} />
      </section>

      <Card className="border border-[var(--border-subtle)]">
        <div className="flex flex-col gap-[var(--space-5)] lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
              Sesión admin
            </p>
            <h2 className="mt-[var(--space-3)] text-[var(--text-xl)] font-black text-[var(--text-primary)]">
              {session?.user.fullName ?? 'Administrador CDI'}
            </h2>
            <p className="mt-[var(--space-1)] text-[var(--text-base)] text-[var(--text-secondary)]">
              {session?.user.email ?? 'admin@tecsup.edu.pe'}
            </p>
          </div>
          <div className="flex flex-wrap gap-[var(--space-2)]">
            {session?.user.roles.map((role) => (
              <Badge key={role} variant="role">
                {role}
              </Badge>
            ))}
          </div>
        </div>
      </Card>
    </PageWrapper>
  );
}
