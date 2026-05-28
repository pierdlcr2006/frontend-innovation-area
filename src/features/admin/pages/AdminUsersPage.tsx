import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Plus } from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { AdminFormModal } from '../../../components/admin/AdminFormModal';
import { AdminUsersFilters } from '../../../components/admin/AdminUsersFilters';
import { AdminTable } from '../../../components/admin/AdminTable';
import { Button } from '../../../components/ui/Button';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
import { useAdminUsers } from '../hooks/useAdminUsers';
import type { CreateUserPayload, SearchUsersParams, UpdateUserPayload, UserStatus, UserSummary } from '../types';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

export function AdminUsersPage() {
  const [filters, setFilters] = useState<SearchUsersParams>({ page: 0, size: 5, sort: 'lastName,asc' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
  const users = useAdminUsers(filters);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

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
  };

  const handleStatusChange = async (userId: string, status: UserStatus) => {
    await users.changeStatus(userId, status);
    setFeedback({ type: 'success', message: 'Estado del usuario actualizado correctamente.' });
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Consola de Control', href: '/dashboard' },
        { label: 'Gestión de usuarios', active: true },
      ]}
      className="pb-20"
    >
      {(feedback || users.error) && (
        <FeedbackAlert
          type={feedback?.type ?? 'error'}
          message={feedback?.message ?? users.error ?? 'No pudimos completar la operación.'}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <AdminUsersFilters
        filters={filters}
        onChange={setFilters}
        action={(
          <Button type="button" variant="navy" fullWidth disabled={!users.capabilities.canCreate || users.isMutating} onClick={openCreateModal} className="h-[54px] min-w-full border border-[var(--surface-base)] shadow-[var(--shadow-card)] ring-1 ring-[var(--border-default)] xl:min-w-[210px]">
            <Plus size={17} aria-hidden="true" />
            Nuevo usuario
          </Button>
        )}
      />

      <AdminTable
        type="users"
        items={users.page.content}
        isLoading={users.isLoading}
        isCompact={isNarrow}
        capabilities={{ canUpdate: users.capabilities.canUpdate, canDisable: users.capabilities.canDisable }}
        onEdit={openEditModal}
        onStatusChange={handleStatusChange}
        pageInfo={users.page}
        onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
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
