import { useEffect, useMemo, useState } from 'react';
import { Save } from 'lucide-react';
import { AdminPermissionsMatrix } from '../../../components/admin/AdminPermissionsMatrix';
import { AdminToolbar } from '../../../components/admin/AdminToolbar';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Button } from '../../../components/ui/Button';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
import { TourHelpButton } from '../../../components/onboarding/TourHelpButton';
import { useAccessManagement } from '../hooks/useAccessManagement';

export function AdminAccessPage() {
  const access = useAccessManagement();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('__ALL_CATEGORIES__');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSave = async () => {
    try {
      await access.saveAllPermissions();
      setFeedback({ type: 'success', message: 'Permisos actualizados correctamente en todos los roles modificados.' });
    } catch {
      setFeedback({ type: 'error', message: access.error ?? 'No se pudieron guardar los permisos de los roles.' });
    }
  };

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
        { label: 'Consola de Control', href: '/dashboard' },
        { label: 'Roles y permisos', active: true },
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
        title="Roles y permisos"
        titleAction={<TourHelpButton tourKey="admin.access" label="Repetir guía de roles y permisos" />}
        titleTourId="admin.access.header"
        searchTourId="admin.access.search"
        filtersTourId="admin.access.filters"
        actionTourId="admin.access.save"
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
        action={
          <Button
            type="button"
            variant="navy"
            disabled={access.isSaving || access.isLoading || !access.hasUnsavedChanges}
            onClick={handleSave}
            className="h-[54px] w-full rounded-full border-2 border-[var(--surface-base)] px-[var(--space-5)] text-[length:var(--text-xs)] text-[var(--text-inverse)] shadow-[var(--shadow-card)] ring-1 ring-[var(--border-default)] sm:w-auto md:min-w-[200px]"
          >
            <Save size={16} aria-hidden="true" />
            {access.isSaving ? 'Guardando...' : 'Guardar permisos'}
          </Button>
        }
        className="mb-[var(--space-5)]"
      />

      <AdminPermissionsMatrix
        roles={access.roles}
        permissions={filteredPermissions}
        rolePermissions={access.rolePermissions}
        disabled={!access.capabilities.canAssignRole || access.isSaving}
        isLoading={access.isLoading}
        tourId="admin.access.matrix"
        rolesTourId="admin.access.roles"
        togglesTourId="admin.access.toggles"
        emptyMessage="No encontramos permisos con esos filtros."
        onTogglePermission={access.toggleRolePermission}
      />
    </PageWrapper>
  );
}
