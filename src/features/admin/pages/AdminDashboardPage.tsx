import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminAuditTimeline } from '../../../components/admin/AdminAuditTimeline';
import { AdminDashboardQuickActions } from '../../../components/admin/AdminDashboardQuickActions';
import { AdminUserDirectoryPanel } from '../../../components/admin/AdminUserDirectoryPanel';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
import { StaggerList } from '../../../components/animations/StaggerList';
import { useAdminDashboard } from '../hooks/useAdminDashboard';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const {
    users,
    roles,
    rolePermissionsCount,
    isLoading,
    usingMockData,
    isUpdating,
    reload: loadDashboardData,
    changeStatus: handleStatusChange,
  } = useAdminDashboard();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'active' | 'disabled'>('active');
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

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
        { label: 'Dashboard', active: true },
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
