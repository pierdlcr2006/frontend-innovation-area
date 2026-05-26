import { useEffect, useMemo, useState } from 'react';
import { ChevronUp, Save, Search, ShieldCheck } from 'lucide-react';
import { AdminPermissionsMatrix } from '../../../components/admin/AdminPermissionsMatrix';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Button } from '../../../components/ui/Button';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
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
import { useParams } from 'react-router-dom';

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
  const { roleCode } = useParams<{ roleCode: string }>();
  const access = useAccessManagement();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(ALL_CATEGORIES);
  const [openRoleCode, setOpenRoleCode] = useState<string | null>(null);
  const [hasInitializedRole, setHasInitializedRole] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const selectedRoleCode = access.selectedRole?.code;
  const isSuperAdmin = selectedRoleCode === 'SUPER_ADMIN';
  const canEditSelectedRole = access.capabilities.canAssignRole && !isSuperAdmin;
  const saveDisabled = !selectedRoleCode || !canEditSelectedRole || access.isSaving || access.isLoadingRole || access.selectedPermissionCodes.length === 0;
  const activeRoles = useMemo(() => access.roles.filter((role) => role.active), [access.roles]);
  const categoryOptions = useMemo(() => {
    return [...new Set(access.permissions.map((permission) => permission.module || 'GENERAL'))].sort();
  }, [access.permissions]);
  const filteredPermissions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return access.permissions.filter((permission) => {
      const permissionModule = permission.module || 'GENERAL';
      const matchesSearch = !query
        || permission.code.toLowerCase().includes(query)
        || permission.description.toLowerCase().includes(query)
        || permissionModule.toLowerCase().includes(query);
      const matchesCategory = categoryFilter === ALL_CATEGORIES || permissionModule === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [access.permissions, categoryFilter, searchQuery]);
  const permissionGroups = useMemo(() => groupPermissions(filteredPermissions), [filteredPermissions]);

  const handleSave = async () => {
    try {
      await access.saveSelectedRole();
      setFeedback({ type: 'success', message: 'Permisos del rol actualizados correctamente.' });
    } catch {
      setFeedback({ type: 'error', message: access.error ?? 'No se pudieron guardar los permisos del rol.' });
    }
  };

  const handleRoleToggle = (nextRoleCode: string) => {
    if (openRoleCode === nextRoleCode) {
      setOpenRoleCode(null);
      return;
    }

    setOpenRoleCode(nextRoleCode);
    if (nextRoleCode !== selectedRoleCode) {
      void access.selectRole(nextRoleCode);
    }
  };

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    if (access.isLoading || hasInitializedRole || !activeRoles.length) return;

    const requestedRole = activeRoles.find((role) => role.code === roleCode)?.code;
    const firstRoleCode = activeRoles[0]?.code;
    const initialRoleCode = requestedRole ?? firstRoleCode;

    if (initialRoleCode) {
      setOpenRoleCode(initialRoleCode);
      setHasInitializedRole(true);
      if (initialRoleCode !== selectedRoleCode) {
        void access.selectRole(initialRoleCode);
      }
    }
  }, [
    access,
    access.isLoading,
    activeRoles,
    hasInitializedRole,
    roleCode,
    selectedRoleCode,
  ]);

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
          onDismiss={() => setFeedback(null)}
        />
      )}

      <section className="min-w-0 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-[var(--space-4)] shadow-[var(--shadow-card)] md:p-[var(--space-5)]">
          <div className="mb-[var(--space-6)] flex flex-col gap-[var(--space-5)] border-b border-[var(--border-subtle)] pb-[var(--space-5)] xl:flex-row xl:items-center xl:justify-between">
            <div className="min-w-0">
              <h2 className="text-[var(--text-3xl)] font-black text-[var(--text-primary)]">
                Roles y permisos
              </h2>
            </div>
          </div>

          {!access.capabilities.canAssignRole && (
            <div className="mb-[var(--space-5)] flex items-center gap-[var(--space-3)] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-4)] text-[var(--text-sm)] font-bold text-[var(--text-muted)]">
              <ShieldCheck size={18} aria-hidden="true" />
              Tu sesión puede consultar roles, pero necesita ROLE_ASSIGN para guardar cambios.
            </div>
          )}

          <div className="space-y-[var(--space-3)]">
            {access.isLoading && (
              <AdminPermissionsMatrix
                groups={[]}
                selectedPermissionCodes={[]}
                disabled
                isLoading
                onTogglePermission={() => undefined}
              />
            )}

            {!access.isLoading && activeRoles.length === 0 && (
              <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-5)] text-sm font-bold text-[var(--text-muted)]">
                No hay roles activos disponibles.
              </div>
            )}

            {!access.isLoading && activeRoles.map((role) => {
              const isOpen = openRoleCode === role.code;
              const isSelectedRole = selectedRoleCode === role.code;
              const roleCanEdit = access.capabilities.canAssignRole && role.code !== 'SUPER_ADMIN';

              return (
                <section key={role.code} className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-card)]">
                  <Button
                    type="button"
                    variant="ghost"
                    aria-expanded={isOpen}
                    className="h-auto w-full justify-between rounded-none px-[var(--space-5)] py-[var(--space-4)] normal-case tracking-normal hover:bg-[var(--surface-subtle)]"
                    onClick={() => handleRoleToggle(role.code)}
                  >
                    <span className="min-w-0 text-left">
                      <span className="block truncate text-[var(--text-lg)] font-black text-[var(--text-primary)]">
                        {getRoleDisplayName(role.code, role.name)}
                      </span>
                      <span className="mt-[var(--space-1)] block truncate text-[var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
                        {role.code}
                      </span>
                    </span>
                    <ChevronUp
                      size={18}
                      className={[
                        'shrink-0 text-[var(--text-primary)] transition-transform duration-200',
                        !isOpen && 'rotate-180',
                      ].filter(Boolean).join(' ')}
                      aria-hidden="true"
                    />
                  </Button>

                  {isOpen && (
                    <div className="border-t border-[var(--border-default)] p-[var(--space-4)] md:p-[var(--space-5)]">
                      {!roleCanEdit && (
                        <div className="mb-[var(--space-4)] flex items-center gap-[var(--space-3)] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-4)] text-[var(--text-sm)] font-bold text-[var(--text-muted)]">
                          <ShieldCheck size={18} aria-hidden="true" />
                          Este rol es solo de consulta desde esta sesión.
                        </div>
                      )}
                      <div className="mb-[var(--space-5)] grid gap-[var(--space-3)] xl:grid-cols-[minmax(0,1fr)_280px_auto] xl:items-center">
                        <Input
                          value={searchQuery}
                          icon={<Search size={18} aria-hidden="true" />}
                          placeholder="Buscar permisos..."
                          className="h-[52px] border-[var(--border-default)] bg-[var(--surface-base)] placeholder:text-[var(--text-muted)]"
                          onChange={(event) => setSearchQuery(event.target.value)}
                        />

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

                        <Button
                          type="button"
                          variant="navy"
                          disabled={!isSelectedRole || saveDisabled}
                          onClick={handleSave}
                          className="h-[52px] w-full border border-[var(--surface-base)] px-[var(--space-5)] text-[length:var(--text-xs)] shadow-[var(--shadow-card)] ring-1 ring-[var(--border-default)] xl:w-auto"
                        >
                          <Save size={16} aria-hidden="true" />
                          Guardar permisos
                        </Button>
                      </div>
                      <AdminPermissionsMatrix
                        groups={isSelectedRole ? permissionGroups : []}
                        selectedPermissionCodes={isSelectedRole ? access.selectedPermissionCodes : []}
                        disabled={!roleCanEdit || access.isSaving}
                        isLoading={!isSelectedRole || access.isLoadingRole}
                        emptyMessage="No encontramos permisos con esos filtros."
                        onTogglePermission={access.togglePermission}
                      />
                    </div>
                  )}
                </section>
              );
            })}
          </div>
      </section>
    </PageWrapper>
  );
}
