import { useEffect, useMemo, useState } from 'react';
import { AdminPermissionsMatrix } from '../../components/admin/AdminPermissionsMatrix';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useAccessManagement } from '../../hooks/admin/useAccessManagement';

export function AdminAccessPage() {
  const access = useAccessManagement();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('__ALL_CATEGORIES__');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const categoryOptions = useMemo(() => {
    return [...new Set(access.permissions.map((p) => p.module || 'GENERAL'))].sort();
  }, [access.permissions]);

  const filteredPermissions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return access.permissions.filter((permission) => {
      const permissionModule = permission.module || 'GENERAL';
      const matchesSearch = !query
        || permission.code.toLowerCase().includes(query)
        || permission.description.toLowerCase().includes(query)
        || permissionModule.toLowerCase().includes(query);
      const matchesCategory = categoryFilter === '__ALL_CATEGORIES__' || permissionModule === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [access.permissions, categoryFilter, searchQuery]);

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Matriz de permisos', active: true },
      ]}
      className="pb-20"
    >
      {(feedback || access.error) && (
        <FeedbackAlert
          type={feedback?.type ?? 'error'}
          message={feedback?.message ?? access.error ?? 'No pudimos completar la operación.'}
          onDismiss={() => {
            setFeedback(null);
            access.clearError?.();
          }}
        />
      )}

      <AdminToolbar
        tourKey="admin.access"
        searchTourId="admin.access.search"
        filtersTourId="admin.access.filters"
        search={{
          value: searchQuery,
          onChange: setSearchQuery,
          placeholder: 'Buscar permisos...',
          ariaLabel: 'Buscar permisos',
        }}
        filters={[
          {
            value: categoryFilter,
            onChange: setCategoryFilter,
            placeholder: 'Todas las categorías',
            ariaLabel: 'Filtrar por categoría',
            options: [
              { value: '__ALL_CATEGORIES__', label: 'Todas las categorías' },
              ...categoryOptions.map((cat) => ({ value: cat, label: cat })),
            ],
          },
        ]}
        className="mb-[var(--space-5)]"
      />

      <AdminPermissionsMatrix
        roles={access.roles}
        permissions={filteredPermissions}
        rolePermissions={access.rolePermissions}
        isLoading={access.isLoading}
        tourId="admin.access.matrix"
        rolesTourId="admin.access.roles"
        emptyMessage="No encontramos permisos con esos filtros."
      />
    </PageWrapper>
  );
}
