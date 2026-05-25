import { useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Plus, UsersRound } from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { AdminUserFormModal } from '../../../components/admin/AdminUserFormModal';
import { AdminUsersFilters } from '../../../components/admin/AdminUsersFilters';
import { AdminUsersList } from '../../../components/admin/AdminUsersList';
import { Badge } from '../../../components/ui/Badge';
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

  const handleSubmit = async (payload: CreateUserPayload | UpdateUserPayload, userId?: string, initialRoleCode?: string) => {
    if (userId) {
      await users.updateUser(userId, payload as UpdateUserPayload);
    } else {
      const created = await users.createUser(payload as CreateUserPayload);
      if (initialRoleCode && users.capabilities.canAssignRole) {
        await users.assignRole(created.id, initialRoleCode);
      }
    }
    closeModal(false);
  };

  const handleStatusChange = async (userId: string, status: UserStatus) => {
    await users.changeStatus(userId, status);
  };

  return (
    <PageWrapper
      breadcrumbs={[{ label: 'Administrador' }, { label: 'Gestión de usuarios', active: true }]}
      title="Gestión de usuarios"
      subtitle="Control de accesos, roles y estado institucional"
      titleIcon={<UsersRound size={32} aria-hidden="true" />}
      action={
        <Button type="button" variant="navy" disabled={!users.capabilities.canCreate || users.isMutating} onClick={openCreateModal}>
          <Plus size={17} aria-hidden="true" />
          Nuevo usuario
        </Button>
      }
    >
      {users.error && (
        <Card className="border border-[var(--color-danger)] bg-[var(--color-danger-bg)]">
          <p className="text-[var(--text-sm)] font-bold text-[var(--color-danger)]">{users.error}</p>
        </Card>
      )}

      <AdminUsersFilters filters={filters} onChange={setFilters} />

      <AdminUsersList
        users={users.page.content}
        isLoading={users.isLoading}
        isCompact={isNarrow}
        capabilities={{ canUpdate: users.capabilities.canUpdate, canDisable: users.capabilities.canDisable }}
        onEdit={openEditModal}
        onStatusChange={handleStatusChange}
      />

      <Card className="flex flex-col gap-[var(--space-4)] border border-[var(--border-subtle)] sm:flex-row sm:items-center sm:justify-between">
        <Badge variant="neutral">{users.page.totalElements} registros</Badge>
        <div className="flex gap-[var(--space-3)]">
          <Button type="button" variant="outlined" disabled={users.page.first || users.isLoading} onClick={() => setFilters((current) => ({ ...current, page: Math.max((current.page ?? 0) - 1, 0) }))}>
            Anterior
          </Button>
          <Button type="button" variant="outlined" disabled={users.page.last || users.isLoading} onClick={() => setFilters((current) => ({ ...current, page: (current.page ?? 0) + 1 }))}>
            Siguiente
          </Button>
        </div>
      </Card>

      <AdminUserFormModal
        open={isModalOpen}
        user={users.selectedUser}
        isSaving={users.isMutating}
        canAssignRole={users.capabilities.canAssignRole}
        onOpenChange={closeModal}
        onSubmit={handleSubmit}
        onAssignRole={users.assignRole}
        onRemoveRole={users.removeRole}
      />
    </PageWrapper>
  );
}
