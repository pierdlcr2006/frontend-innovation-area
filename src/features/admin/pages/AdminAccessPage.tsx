import { useEffect, useMemo, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Save, Search, ShieldCheck } from 'lucide-react';
import { AdminPermissionsMatrix } from '../../../components/admin/AdminPermissionsMatrix';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/Select';
import { useAccessManagement } from '../hooks/useAccessManagement';
import type { AccessPermissionSummary } from '../types';
import { useNavigate, useParams } from 'react-router-dom';

const ALL_CATEGORIES = '__ALL_CATEGORIES__';

const ROLE_DISPLAY_NAMES: Record<string, string> = {
  ADMIN: 'Administrador',
  SUPER_ADMIN: 'Super administrador',
  INNOVATION_ADMIN: 'Administrador de innovación',
  INNOVATION_COORDINATOR: 'Coordinador de innovación',
  TEACHER: 'Docente',
  STUDENT: 'Participante',
  GUEST: 'Invitado',
};

function getRoleDisplayName(roleCode?: string, fallback?: string) {
  if (!roleCode) return fallback ?? 'Selecciona un rol';
  return ROLE_DISPLAY_NAMES[roleCode] ?? fallback ?? roleCode.replaceAll('_', ' ').toLowerCase();
}

function groupPermissions(permissions: AccessPermissionSummary[]) {
  const groups = new Map<string, AccessPermissionSummary[]>();

  permissions.forEach((permission) => {
    const moduleName = permission.module || 'GENERAL';
    const current = groups.get(moduleName) ?? [];
    current.push(permission);
    groups.set(moduleName, current);
  });

  return [...groups.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([module, modulePermissions]) => ({
      module,
      permissions: [...modulePermissions].sort((left, right) => left.code.localeCompare(right.code)),
    }));
}

export function AdminAccessPage() {
  const navigate = useNavigate();
  const { roleCode } = useParams<{ roleCode: string }>();
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
  const access = useAccessManagement();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [categoryFilter, setCategoryFilter] = useState(ALL_CATEGORIES);
  const selectedRoleCode = access.selectedRole?.code;
  const firstRoleCode = access.roles[0]?.code;
  const isSuperAdmin = selectedRoleCode === 'SUPER_ADMIN';
  const canEditSelectedRole = access.capabilities.canAssignRole && !isSuperAdmin;
  const saveDisabled = !canEditSelectedRole || access.isSaving || access.isLoadingRole || access.selectedPermissionCodes.length === 0;
  const selectedPermissionSet = useMemo(() => new Set(access.selectedPermissionCodes), [access.selectedPermissionCodes]);
  const permissionStats = useMemo(() => {
    const total = access.permissions.length;
    const active = access.permissions.filter((permission) => selectedPermissionSet.has(permission.code)).length;

    return {
      total,
      active,
      inactive: Math.max(total - active, 0),
    };
  }, [access.permissions, selectedPermissionSet]);
  const categoryOptions = useMemo(() => {
    return [...new Set(access.permissions.map((permission) => permission.module || 'GENERAL'))].sort();
  }, [access.permissions]);
  const filteredPermissions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return access.permissions.filter((permission) => {
      const permissionModule = permission.module || 'GENERAL';
      const isSelected = selectedPermissionSet.has(permission.code);
      const matchesSearch = !query
        || permission.code.toLowerCase().includes(query)
        || permission.description.toLowerCase().includes(query)
        || permissionModule.toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'all'
        || (statusFilter === 'active' && isSelected)
        || (statusFilter === 'inactive' && !isSelected);
      const matchesCategory = categoryFilter === ALL_CATEGORIES || permissionModule === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [access.permissions, categoryFilter, searchQuery, selectedPermissionSet, statusFilter]);
  const permissionGroups = useMemo(() => groupPermissions(filteredPermissions), [filteredPermissions]);

  const handleSave = async () => {
    await access.saveSelectedRole();
  };

  useEffect(() => {
    if (access.isLoading || !access.roles.length) return;

    if (!roleCode && firstRoleCode) {
      navigate(`/admin/access/${firstRoleCode}`, { replace: true });
      return;
    }

    if (roleCode && roleCode !== access.selectedRole?.code) {
      void access.selectRole(roleCode);
    }
  }, [
    access.isLoading,
    access.roles.length,
    access.selectRole,
    firstRoleCode,
    navigate,
    roleCode,
    selectedRoleCode,
  ]);

  return (
    <PageWrapper fullWidth>
      {access.error && (
        <Card className="border border-[var(--color-danger)] bg-[var(--color-danger-bg)]">
          <p className="text-[var(--text-sm)] font-bold text-[var(--color-danger)]">{access.error}</p>
        </Card>
      )}

      <section className="min-w-0 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-[var(--space-4)] shadow-[var(--shadow-card)] md:p-[var(--space-5)]">
          <div className="mb-[var(--space-6)] flex flex-col gap-[var(--space-5)] border-b border-[var(--border-subtle)] pb-[var(--space-5)] xl:flex-row xl:items-center xl:justify-between">
            <div className="min-w-0">
              <h2 className="text-[var(--text-3xl)] font-black text-[var(--text-primary)]">
                {getRoleDisplayName(selectedRoleCode, access.selectedRole?.name)}
              </h2>
            </div>

            <div className={isNarrow ? 'flex flex-col gap-[var(--space-3)]' : 'flex shrink-0 items-center gap-[var(--space-3)]'}>
              <Button type="button" variant="navy" disabled={saveDisabled} onClick={handleSave}>
                <Save size={16} aria-hidden="true" />
                Guardar permisos
              </Button>
            </div>
          </div>

          <div className="mb-[var(--space-5)] flex flex-col gap-[var(--space-3)] xl:flex-row xl:items-center xl:justify-between">
            <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-3)] lg:flex-row lg:flex-nowrap lg:items-center">
              <Input
                value={searchQuery}
                icon={<Search size={18} aria-hidden="true" />}
                placeholder="Buscar permisos..."
                className="h-[52px] border-[var(--border-default)] bg-[var(--surface-base)] placeholder:text-[var(--text-muted)] lg:w-[420px] lg:flex-none"
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              <div className="flex gap-[var(--space-2)] overflow-x-auto pb-[var(--space-1)] lg:flex-nowrap lg:overflow-visible lg:pb-0">
                {[
                  { value: 'all', label: 'Todos', count: permissionStats.total },
                  { value: 'active', label: 'Activos', count: permissionStats.active },
                  { value: 'inactive', label: 'Inactivos', count: permissionStats.inactive },
                ].map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant={statusFilter === option.value ? 'navy' : 'outlined'}
                    className={[
                      'h-[46px] shrink-0 gap-[var(--space-2)] rounded-full px-[var(--space-4)] normal-case tracking-normal shadow-[var(--shadow-card)]',
                      statusFilter !== option.value && 'border-transparent bg-[var(--surface-base)]',
                    ].filter(Boolean).join(' ')}
                    onClick={() => setStatusFilter(option.value as 'all' | 'active' | 'inactive')}
                  >
                    <span>{option.label}</span>
                    <span
                      className={[
                        'rounded-full px-[var(--space-2)] py-[2px] text-[var(--text-xs)] font-black',
                        statusFilter === option.value
                          ? 'bg-[var(--surface-overlay)] text-[var(--text-inverse)]'
                          : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]',
                      ].join(' ')}
                    >
                      {option.count}
                    </span>
                  </Button>
                ))}
              </div>
            </div>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-[52px] w-full rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] xl:w-[280px]">
                <SelectValue placeholder="Todas las categorías" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_CATEGORIES}>Todas las categorías</SelectItem>
                {categoryOptions.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {!access.capabilities.canAssignRole && (
            <div className="mb-[var(--space-5)] flex items-center gap-[var(--space-3)] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-4)] text-[var(--text-sm)] font-bold text-[var(--text-muted)]">
              <ShieldCheck size={18} aria-hidden="true" />
              Tu sesión puede consultar roles, pero necesita ROLE_ASSIGN para guardar cambios.
            </div>
          )}

          <AdminPermissionsMatrix
            groups={permissionGroups}
            selectedPermissionCodes={access.selectedPermissionCodes}
            disabled={!canEditSelectedRole || access.isSaving}
            isLoading={access.isLoading || access.isLoadingRole}
            emptyMessage="No encontramos permisos con esos filtros."
            onTogglePermission={access.togglePermission}
          />
      </section>
    </PageWrapper>
  );
}
