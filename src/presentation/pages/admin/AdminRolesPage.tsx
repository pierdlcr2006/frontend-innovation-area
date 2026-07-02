import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { AdminTable } from '../../components/admin/AdminTable';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useAdminRoles } from '../../hooks/admin/useAdminRoles';
import type { AccessRoleSummary } from '@domain';

type RoleStatusFilter = 'all' | 'active' | 'inactive';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

export function AdminRolesPage() {
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
  const roles = useAdminRoles();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<RoleStatusFilter>('active');
  const [feedback, setFeedback] = useState<FeedbackState>(
    (location.state as { feedback?: FeedbackState })?.feedback ?? null
  );

  useEffect(() => {
    if (location.state) {
      window.history.replaceState({}, '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const filteredRoles = useMemo(() => {
    const term = search.trim().toLowerCase();
    const statusRoles = roles.roles.filter((role) => {
      if (statusFilter === 'active') return role.active;
      if (statusFilter === 'inactive') return !role.active;
      return true;
    });

    if (!term) return statusRoles;

    return statusRoles.filter((role) => (
      role.code.toLowerCase().includes(term)
      || role.name.toLowerCase().includes(term)
      || (role.description ?? '').toLowerCase().includes(term)
    ));
  }, [roles.roles, search, statusFilter]);

  const openEditPage = (role: AccessRoleSummary) => {
    navigate(`/admin/roles/${role.code}/edit`);
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Roles', active: true },
      ]}
      className="pb-20"
    >
      {(feedback || roles.error) && (
        <FeedbackAlert
          type={feedback?.type ?? 'error'}
          message={feedback?.message ?? roles.error ?? 'No pudimos completar la operación.'}
          onDismiss={() => {
            setFeedback(null);
            roles.clearError();
          }}
        />
      )}

      <AdminToolbar
        search={{
          ariaLabel: 'Buscar roles',
          value: search,
          placeholder: 'Buscar por código, nombre o descripción',
          onChange: setSearch,
        }}
        filters={[
          {
            ariaLabel: 'Filtrar roles por estado',
            value: statusFilter,
            placeholder: 'Estado',
            options: [
              { value: 'all', label: 'Todos los estados' },
              { value: 'active', label: 'Activos' },
              { value: 'inactive', label: 'Inactivos' },
            ],
            onChange: (value) => setStatusFilter(value as RoleStatusFilter),
          },
        ]}
        actionLabel="Nuevo rol"
        onAction={() => navigate('/admin/roles/new')}
        actionDisabled={!roles.capabilities.canAssignRole || roles.isMutating}
      />

      <AdminTable
        type="roles"
        items={filteredRoles}
        isLoading={roles.isLoading}
        isCompact={isNarrow}
        onEdit={roles.capabilities.canAssignRole ? openEditPage : undefined}
      />
    </PageWrapper>
  );
}
