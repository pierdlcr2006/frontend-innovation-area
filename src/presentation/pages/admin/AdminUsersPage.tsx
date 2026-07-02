import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Plus, Upload } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminFormModal } from '../../components/admin/AdminFormModal';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { AdminTable } from '../../components/admin/AdminTable';
import { Button } from '../../components/ui/Button';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useAdminUsers } from '../../hooks/admin/useAdminUsers';
import { USER_IMPORT_PERMISSIONS } from '@shared/roles';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { translateUserError } from '@shared/errorMessages';
import type { UserStatus, UserSummary, UserType } from '@domain';
import type { CreateUserPayload, SearchUsersParams, UpdateUserPayload } from '@application/dtos';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

const USER_TYPES: Array<{ value: UserType | 'all'; label: string }> = [
  { value: 'all', label: 'Todos los tipos' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'COORDINATOR', label: 'Coordinador' },
  { value: 'TEACHER', label: 'Docente' },
  { value: 'STUDENT', label: 'Estudiante' },
  { value: 'STAFF', label: 'Staff' },
];

const USER_STATUSES: Array<{ value: UserStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'ACTIVE', label: 'Activo' },
  { value: 'INACTIVE', label: 'Inactivo' },
  { value: 'DISABLED', label: 'Deshabilitado' },
  { value: 'PENDING', label: 'Pendiente' },
];

export function AdminUsersPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [filters, setFilters] = useState<SearchUsersParams>({ page: 0, size: 5, sort: 'lastName,asc' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(
    (location.state as { feedback?: FeedbackState })?.feedback ?? null
  );
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
  const users = useAdminUsers(filters);
  const grantedPermissions = useAuthStore((state) => state.session?.user.permissions ?? []);
  const canImportUsers = grantedPermissions.includes(USER_IMPORT_PERMISSIONS.validate);

  useEffect(() => {
    if (location.state) {
      window.history.replaceState({}, '');
      users.reload();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    const handleOpenCreateModal = () => {
      users.clearSelectedUser();
      setIsModalOpen(true);
    };

    const handleCloseCreateModal = () => {
      users.clearSelectedUser();
      setIsModalOpen(false);
    };

    const handleOpenEditModal = () => {
      const firstUser = users.page.content[0];
      if (firstUser) {
        void openEditModal(firstUser);
      }
    };

    const handleCloseEditModal = () => {
      closeModal(false);
    };

    window.addEventListener('cdi:onboarding:admin-users-open-create', handleOpenCreateModal);
    window.addEventListener('cdi:onboarding:admin-users-close-create', handleCloseCreateModal);
    window.addEventListener('cdi:onboarding:admin-users-open-edit', handleOpenEditModal);
    window.addEventListener('cdi:onboarding:admin-users-close-edit', handleCloseEditModal);
    return () => {
      window.removeEventListener('cdi:onboarding:admin-users-open-create', handleOpenCreateModal);
      window.removeEventListener('cdi:onboarding:admin-users-close-create', handleCloseCreateModal);
      window.removeEventListener('cdi:onboarding:admin-users-open-edit', handleOpenEditModal);
      window.removeEventListener('cdi:onboarding:admin-users-close-edit', handleCloseEditModal);
    };
  }, [users]);

  const openCreateModal = () => {
    users.clearSelectedUser();
    setIsModalOpen(true);
  };

  const openEditModal = async (user: UserSummary) => {
    const detail = await users.selectUser(user.id);
    if (detail) setIsModalOpen(true);
  };

  const closeModal = (open: boolean) => {
    setIsModalOpen(open);
    if (!open) users.clearSelectedUser();
  };

  const handleSubmit = async (payload: CreateUserPayload | UpdateUserPayload, userId?: string, roleCodes?: string[]) => {
    try {
      if (userId) {
        const { status, ...updatePayload } = payload as any;
        const updated = await users.updateUser(userId, updatePayload as UpdateUserPayload);
        if (users.selectedUser && users.selectedUser.status !== status) {
          await users.changeStatus(userId, status);
        }
        if (users.capabilities.canAssignRole && roleCodes) {
          await users.syncRoles(userId, updated.roles.map((role) => role.code), roleCodes);
        }
        setFeedback({ type: 'success', message: 'Usuario actualizado correctamente.' });
      } else {
        const created = await users.createUser(payload as CreateUserPayload);
        if (users.capabilities.canAssignRole && roleCodes) {
          await users.syncRoles(created.id, created.roles.map((role) => role.code), roleCodes);
        }
        setFeedback({ type: 'success', message: 'Usuario creado correctamente.' });
      }
      closeModal(false);
    } catch (error) {
      // Close modal so the FeedbackAlert is visible
      closeModal(false);
      setFeedback({
        type: 'error',
        message: translateUserError(error, userId ? 'update' : 'create'),
      });
      return null;
    }
  };

  const handleStatusChange = async (userId: string, status: UserStatus) => {
    try {
      await users.changeStatus(userId, status);
      setFeedback({ type: 'success', message: 'Estado del usuario actualizado correctamente.' });
    } catch (error) {
      setFeedback({ type: 'error', message: translateUserError(error, 'status') });
    }
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Gestión de usuarios', active: true },
      ]}
      className="pb-20"
    >
      {feedback && (
        <FeedbackAlert
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <AdminToolbar
        tourKey="admin.users"
        searchTourId="admin.users.search"
        filtersTourId="admin.users.filters"
        actionTourId="admin.users.create"
        search={{
          ariaLabel: 'Buscar usuarios',
          value: filters.search ?? '',
          placeholder: 'Buscar por nombre o correo',
          onChange: (search) => setFilters((current) => ({ ...current, search, page: 0 })),
        }}
        filters={[
          {
            ariaLabel: 'Filtrar usuarios por tipo',
            value: filters.userType || 'all',
            placeholder: 'Tipo',
            options: USER_TYPES,
            onChange: (value) => setFilters((current) => ({ ...current, userType: value === 'all' ? undefined : value, page: 0 })),
          },
          {
            ariaLabel: 'Filtrar usuarios por estado',
            value: filters.status || 'all',
            placeholder: 'Estado',
            options: USER_STATUSES,
            onChange: (value) => setFilters((current) => ({ ...current, status: value === 'all' ? undefined : value, page: 0 })),
          },
        ]}
        action={(
          <div className="flex w-full flex-col gap-[var(--space-2)] sm:w-auto sm:flex-row">
            {canImportUsers && (
              <Button
                type="button"
                variant="outlined"
                fullWidth
                disabled={users.isMutating}
                onClick={() => navigate('/admin/users/import')}
                className="h-[54px] min-w-full border-2 border-[var(--border-default)] shadow-[var(--shadow-xs)] sm:w-auto xl:min-w-[200px]"
              >
                <Upload size={17} aria-hidden="true" />
                Importar usuarios
              </Button>
            )}
            <Button type="button" variant="navy" fullWidth disabled={!users.capabilities.canCreate || users.isMutating} onClick={openCreateModal} className="h-[54px] min-w-full border border-[var(--surface-base)] shadow-[var(--shadow-card)] ring-1 ring-[var(--border-default)] xl:min-w-[210px]">
              <Plus size={17} aria-hidden="true" />
              Nuevo usuario
            </Button>
          </div>
        )}
      />

      <AdminTable
        type="users"
        items={users.page.content}
        isLoading={users.isLoading}
        isCompact={isNarrow}
        tourId="admin.users.table"
        capabilities={{ canUpdate: users.capabilities.canUpdate, canDisable: users.capabilities.canDisable }}
        onEdit={openEditModal}
        onStatusChange={handleStatusChange}
        pageInfo={users.page}
        onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
        pageSizeOptions={[5, 10, 25, 50]}
        onSizeChange={(size) => setFilters((current) => ({ ...current, size, page: 0 }))}
      />

      <AdminFormModal
        open={isModalOpen}
        onOpenChange={closeModal}
        type="user"
        initialData={users.selectedUser}
        isSaving={users.isMutating}
        roles={users.roles}
        isLoadingRoles={users.isLoadingRoles}
        canAssignRole={users.capabilities.canAssignRole}
        rolesError={users.rolesError}
        onSubmit={handleSubmit}
      />
    </PageWrapper>
  );
}
