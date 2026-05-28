import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminAuditTimeline } from '../../../components/admin/AdminAuditTimeline';
import { AdminDashboardQuickActions } from '../../../components/admin/AdminDashboardQuickActions';
import { AdminUserDirectoryPanel } from '../../../components/admin/AdminUserDirectoryPanel';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
import { StaggerList } from '../../../components/animations/StaggerList';
import { useAuthStore } from '../../../store/useAuthStore';
import {
  MOCK_ADMIN_ROLE_PERMISSIONS_COUNT_FALLBACK,
  MOCK_ADMIN_ROLES_FALLBACK,
  MOCK_ADMIN_USERS_FALLBACK,
} from '../../../lib/mockData';
import * as usersApi from '../api/usersApi';
import type { UserSummary, AccessRoleSummary } from '../types';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const session = useAuthStore((state) => state.session);
  const accessToken = session?.accessToken ?? null;

  const [users, setUsers] = useState<UserSummary[]>([]);
  const [roles, setRoles] = useState<AccessRoleSummary[]>([]);
  const [rolePermissionsCount, setRolePermissionsCount] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [usingMockData, setUsingMockData] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'active' | 'disabled'>('active');
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  const loadDashboardData = useCallback(async (signal?: AbortSignal) => {
    if (!accessToken) {
      setUsers(MOCK_ADMIN_USERS_FALLBACK);
      setRoles(MOCK_ADMIN_ROLES_FALLBACK);
      setRolePermissionsCount(MOCK_ADMIN_ROLE_PERMISSIONS_COUNT_FALLBACK);
      setUsingMockData(true);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      const usersPage = await usersApi.searchUsers(accessToken, { size: 100, sort: 'lastName,asc' }, signal);
      const rolesList = await usersApi.listAccessRoles(accessToken, signal);

      if (signal?.aborted) return;

      const fetchedUsers = usersPage.content || [];
      const fetchedRoles = rolesList || [];

      setUsers(fetchedUsers);
      setRoles(fetchedRoles);
      setUsingMockData(false);

      const counts: Record<string, number> = {};
      for (const role of fetchedRoles) {
        try {
          const roleDetail = await usersApi.getAccessRole(accessToken, role.code, signal);
          counts[role.code] = roleDetail.permissions.length;
        } catch (error) {
          console.warn(`Error loading permissions for role ${role.code}:`, error);
          counts[role.code] = 12;
        }
      }

      if (signal?.aborted) return;
      setRolePermissionsCount(counts);
    } catch (error) {
      console.warn('Could not load backend data. Falling back to local demonstration data.', error);
      if (signal?.aborted) return;
      setUsers(MOCK_ADMIN_USERS_FALLBACK);
      setRoles(MOCK_ADMIN_ROLES_FALLBACK);
      setRolePermissionsCount(MOCK_ADMIN_ROLE_PERMISSIONS_COUNT_FALLBACK);
      setUsingMockData(true);
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, [accessToken]);

  useEffect(() => {
    const controller = new AbortController();
    void loadDashboardData(controller.signal);
    return () => controller.abort();
  }, [loadDashboardData]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!event.altKey) return;

      const key = event.key.toLowerCase();
      if (key === 'u') {
        event.preventDefault();
        navigate('/admin/users');
      } else if (key === 'a') {
        event.preventDefault();
        navigate('/admin/access');
      } else if (key === 'p') {
        event.preventDefault();
        navigate('/profile');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  const handleStatusChange = async (userId: string, nextStatus: 'ACTIVE' | 'DISABLED') => {
    setIsUpdating(userId);
    try {
      if (usingMockData) {
        await new Promise((resolve) => window.setTimeout(resolve, 600));
        setUsers((previousUsers) =>
          previousUsers.map((user) => (user.id === userId ? { ...user, status: nextStatus } : user)),
        );
      } else {
        await usersApi.changeUserStatus(accessToken!, userId, nextStatus);
        await loadDashboardData();
      }
    } catch (error) {
      console.error('Error changing status:', error);
    } finally {
      setIsUpdating(null);
    }
  };

  const activeUsers = users.filter((user) => user.status === 'ACTIVE');
  const disabledUsers = users.filter((user) => user.status === 'DISABLED' || user.status === 'PENDING');
  const filteredItems = (activeTab === 'active' ? activeUsers : disabledUsers).filter(
    (user) =>
      user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.institutionalEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.userType.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Consola de Control', href: '/dashboard' },
        { label: 'Administración', active: true },
      ]}
    >
      <StaggerList className="flex flex-col gap-[var(--space-8)] pb-12" stagger={0.06}>
        {usingMockData && (
          <FeedbackAlert
            type="error"
            message="Modo demostración local: la conexión con el backend no está disponible. Mostrando datos ficticios interactivos de auditoría."
            className="border-[var(--color-warning)] bg-[var(--color-warning-bg)] text-[var(--color-warning)]"
          />
        )}

        <AdminDashboardQuickActions onNavigate={navigate} />

        <div className="grid grid-cols-1 items-start gap-[var(--space-8)] lg:grid-cols-3">
          <div className="lg:col-span-2">
            <AdminUserDirectoryPanel
              users={filteredItems}
              activeUsersCount={activeUsers.length}
              disabledUsersCount={disabledUsers.length}
              activeTab={activeTab}
              expandedItemId={expandedItemId}
              isLoading={isLoading}
              isUpdating={isUpdating}
              searchQuery={searchQuery}
              onRefresh={() => loadDashboardData()}
              onSearchChange={setSearchQuery}
              onTabChange={(tab) => {
                setActiveTab(tab);
                setExpandedItemId(null);
              }}
              onExpand={setExpandedItemId}
              onStatusChange={handleStatusChange}
            />
          </div>

          <AdminAuditTimeline
            users={users}
            roles={roles}
            rolePermissionsCount={rolePermissionsCount}
            isLoading={isLoading}
          />
        </div>
      </StaggerList>
    </PageWrapper>
  );
}
