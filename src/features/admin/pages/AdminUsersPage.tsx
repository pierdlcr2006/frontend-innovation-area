import { useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Plus } from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { AdminUserFormModal } from '../../../components/admin/AdminUserFormModal';
import { AdminUsersFilters } from '../../../components/admin/AdminUsersFilters';
import { AdminUsersList } from '../../../components/admin/AdminUsersList';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { useAdminUsers } from '../hooks/useAdminUsers';
import type { CreateUserPayload, SearchUsersParams, UpdateUserPayload, UserStatus, UserSummary } from '../types';

export function AdminUsersPage() {
  const [filters, setFilters] = useState<SearchUsersParams>({ page: 0, size: 5, sort: 'lastName,asc' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
  const users = useAdminUsers(filters);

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
    } else {
      const created = await users.createUser(payload as CreateUserPayload);
      if (users.capabilities.canAssignRole && roleCodes) {
        await users.syncRoles(created.id, created.roles.map((role) => role.code), roleCodes);
      }
    }
    closeModal(false);
  };

  const handleStatusChange = async (userId: string, status: UserStatus) => {
    await users.changeStatus(userId, status);
  };

  return (
    <PageWrapper>
      {users.error && (
        <Card className="border border-[var(--color-danger)] bg-[var(--color-danger-bg)]">
          <p className="text-[var(--text-sm)] font-bold text-[var(--color-danger)]">{users.error}</p>
        </Card>
      )}

      <AdminUsersFilters
        filters={filters}
        onChange={setFilters}
        action={(
          <Button type="button" variant="navy" fullWidth disabled={!users.capabilities.canCreate || users.isMutating} onClick={openCreateModal} className="h-[54px] min-w-full shadow-[var(--shadow-card)] xl:min-w-[210px]">
            <Plus size={17} aria-hidden="true" />
            Nuevo usuario
          </Button>
        )}
      />

      <AdminUsersList
        users={users.page.content}
        isLoading={users.isLoading}
        isCompact={isNarrow}
        capabilities={{ canUpdate: users.capabilities.canUpdate, canDisable: users.capabilities.canDisable }}
        onEdit={openEditModal}
        onStatusChange={handleStatusChange}
        pageInfo={users.page}
        onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
      />

      <AdminUserFormModal
        open={isModalOpen}
        user={users.selectedUser}
        roles={users.roles}
        isSaving={users.isMutating}
        isLoadingRoles={users.isLoadingRoles}
        canAssignRole={users.capabilities.canAssignRole}
        rolesError={users.rolesError}
        onOpenChange={closeModal}
        onSubmit={handleSubmit}
      />
    </PageWrapper>
  );
}
