import { useCallback, useState } from 'react';
import { ChevronUp, KeyRound, LockKeyhole, ShieldCheck, UserCog, UsersRound } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { Switch } from '../ui/Switch';
import type { AccessPermissionSummary } from '../../features/admin/types';

type PermissionGroup = {
  module: string;
  permissions: AccessPermissionSummary[];
};

function getModuleIcon(module: string) {
  const normalizedModule = module.toLowerCase();

  if (normalizedModule.includes('auth')) return KeyRound;
  if (normalizedModule.includes('user')) return UsersRound;
  if (normalizedModule.includes('role')) return ShieldCheck;

  return UserCog;
}

const PERMISSION_DESCRIPTIONS_ES: Record<string, string> = {
  AUTH_SESSION_READ: 'Permite consultar sesiones activas, tokens emitidos y accesos recientes de los usuarios institucionales.',
  AUTH_SESSION_REVOKE: 'Permite revocar sesiones abiertas para cerrar accesos activos cuando exista riesgo o cambio de permisos.',
  USER_READ: 'Permite buscar, listar y revisar la información institucional de usuarios registrados.',
  USER_CREATE: 'Permite registrar nuevos usuarios institucionales y preparar su acceso inicial al sistema.',
  USER_UPDATE: 'Permite editar datos de usuario, perfil institucional y atributos administrativos.',
  USER_DISABLE: 'Permite deshabilitar usuarios para bloquear su acceso sin eliminar su historial.',
  ROLE_READ: 'Permite consultar roles, permisos asignados y la matriz RBAC disponible.',
  ROLE_ASSIGN: 'Permite asignar o retirar roles a usuarios según su responsabilidad institucional.',
  ROLE_MANAGE: 'Permite crear, actualizar y administrar roles del catálogo RBAC.',
  PROJECT_READ: 'Permite consultar proyectos de innovación, sus datos principales y su estado actual.',
  PROJECT_CREATE: 'Permite crear proyectos de innovación desde el flujo correspondiente.',
  PROJECT_UPDATE: 'Permite editar información, alcance y metadatos de proyectos existentes.',
  PROJECT_APPROVE: 'Permite aprobar proyectos que cumplan los criterios de evaluación institucional.',
  PROJECT_DELETE: 'Permite eliminar lógicamente proyectos, conservando trazabilidad para auditoría.',
  PROJECT_SUBMIT: 'Permite enviar proyectos a revisión o evaluación formal.',
  PROJECT_REVIEW: 'Permite revisar proyectos enviados y registrar observaciones del proceso.',
  PROJECT_REJECT: 'Permite rechazar proyectos cuando no cumplen los requisitos definidos.',
  PROJECT_ARCHIVE: 'Permite archivar proyectos cerrados o fuera de operación.',
  PROJECT_MEMBER_MANAGE: 'Permite administrar integrantes, mentores y revisores asociados a un proyecto.',
  PROJECT_DOCUMENT_MANAGE: 'Permite gestionar documentos, evidencias y metadatos adjuntos del proyecto.',
  PROJECT_COMMENT_CREATE: 'Permite registrar comentarios y seguimiento dentro del historial del proyecto.',
  PROJECT_EVALUATE: 'Permite evaluar proyectos de innovación y registrar resultados de evaluación.',
  PROJECT_KPI_READ: 'Permite consultar indicadores y métricas clave asociadas a proyectos.',
  PROJECT_KPI_MANAGE: 'Permite crear o actualizar indicadores de desempeño de proyectos.',
  PROJECT_TIMELINE_READ: 'Permite revisar la línea de tiempo, hitos y eventos del proyecto.',
  TEAM_READ: 'Permite consultar equipos de colaboración, sus integrantes y estado operativo.',
  TEAM_CREATE: 'Permite crear equipos de trabajo vinculados a iniciativas o proyectos.',
  TEAM_UPDATE: 'Permite editar datos del equipo, configuración y descripción colaborativa.',
  TEAM_DELETE: 'Permite eliminar lógicamente equipos, manteniendo trazabilidad del registro.',
  TEAM_MEMBER_MANAGE: 'Permite agregar, retirar o actualizar integrantes dentro de un equipo.',
  TEAM_INVITE: 'Permite enviar invitaciones a usuarios y cancelar invitaciones pendientes.',
  TEAM_INVITATION_RESPOND: 'Permite aceptar o rechazar invitaciones recibidas para un equipo.',
  TEAM_ROLE_ASSIGN: 'Permite asignar roles internos dentro del equipo, como líder o integrante.',
  TEAM_PROJECT_LINK: 'Permite vincular equipos de colaboración con proyectos de innovación.',
  TEAM_ACTIVITY_READ: 'Permite consultar la actividad histórica y eventos registrados del equipo.',
};

function getPermissionDescription(permission: AccessPermissionSummary) {
  return PERMISSION_DESCRIPTIONS_ES[permission.code] ?? permission.description;
}

interface AdminPermissionsMatrixProps {
  groups: PermissionGroup[];
  selectedPermissionCodes: string[];
  disabled: boolean;
  isLoading: boolean;
  emptyMessage?: string;
  onTogglePermission: (permissionCode: string) => void;
}

export function AdminPermissionsMatrix({
  groups,
  selectedPermissionCodes,
  disabled,
  isLoading,
  emptyMessage = 'No hay permisos activos disponibles.',
  onTogglePermission,
}: AdminPermissionsMatrixProps) {
  const selected = new Set(selectedPermissionCodes);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set());

  const toggleGroup = useCallback((module: string) => {
    setCollapsedGroups((current) => {
      const next = new Set(current);
      if (next.has(module)) {
        next.delete(module);
      } else {
        next.add(module);
      }

      return next;
    });
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-[var(--space-4)]">
        <Skeleton className="h-[96px] rounded-[var(--radius-lg)]" />
        <Skeleton className="h-[140px] rounded-[var(--radius-lg)]" />
        <Skeleton className="h-[140px] rounded-[var(--radius-lg)]" />
      </div>
    );
  }

  if (!groups.length) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-5)] text-[var(--text-sm)] font-bold text-[var(--text-muted)]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)]">
      {groups.map((group) => {
        const ModuleIcon = getModuleIcon(group.module);
        const isCollapsed = collapsedGroups.has(group.module);

        return (
        <section key={group.module} className="border-b border-[var(--border-default)] p-[var(--space-4)] last:border-b-0 md:p-[var(--space-5)]">
          <Button
            type="button"
            variant="ghost"
            aria-expanded={!isCollapsed}
            className={[
              'mb-[var(--space-4)] h-auto w-full justify-between rounded-[var(--radius-md)] p-0 normal-case tracking-normal hover:bg-transparent',
              isCollapsed && 'mb-0',
            ].filter(Boolean).join(' ')}
            onClick={() => toggleGroup(group.module)}
          >
            <div className="flex min-w-0 items-center gap-[var(--space-3)]">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-brand-500)] text-[var(--text-inverse)]">
                <ModuleIcon size={17} aria-hidden="true" />
              </span>
              <h3 className="truncate text-[var(--text-md)] font-black text-[var(--text-primary)]">
                {group.module}
              </h3>
            </div>
            <ChevronUp
              size={18}
              className={[
                'shrink-0 text-[var(--text-primary)] transition-transform duration-200',
                isCollapsed && 'rotate-180',
              ].filter(Boolean).join(' ')}
              aria-hidden="true"
            />
          </Button>

          {!isCollapsed && (
          <div className="grid gap-[var(--space-3)] xl:grid-cols-2">
            {group.permissions.map((permission) => {
              const isSelected = selected.has(permission.code);

              return (
                <Button
                  key={permission.code}
                  type="button"
                  variant="outlined"
                  aria-pressed={isSelected}
                  aria-disabled={disabled}
                  className={[
                    'h-auto min-h-[76px] w-full items-center justify-between rounded-[var(--radius-md)] border-[var(--border-default)] px-[var(--space-4)] py-[var(--space-3)] normal-case tracking-normal shadow-none',
                    'bg-[var(--surface-base)] hover:bg-[var(--surface-subtle)]',
                    isSelected && 'bg-[var(--surface-base)]',
                    disabled && 'cursor-not-allowed hover:bg-[var(--surface-base)]',
                  ].filter(Boolean).join(' ')}
                  onClick={() => {
                    if (!disabled) onTogglePermission(permission.code);
                  }}
                >
                  <span className="flex min-w-0 items-center gap-[var(--space-4)] text-left">
                    <Switch
                      checked={isSelected}
                      readOnly
                      disabled={disabled}
                    />
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-[var(--color-brand-500)]">
                      <ModuleIcon size={20} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[var(--text-sm)] font-black text-[var(--text-primary)]">{permission.code}</span>
                      <span className="mt-[var(--space-1)] block text-[var(--text-xs)] leading-5 text-[var(--text-muted)]">{getPermissionDescription(permission)}</span>
                    </span>
                  </span>
                  <span className="ml-[var(--space-3)] shrink-0 text-[var(--text-muted)]">
                    {disabled ? <LockKeyhole size={16} aria-hidden="true" /> : (
                      <Badge
                        variant="neutral"
                        size="sm"
                        className={isSelected ? 'bg-[var(--color-brand-50)] text-[var(--color-brand-500)]' : undefined}
                      >
                        {isSelected ? 'Activo' : 'Libre'}
                      </Badge>
                    )}
                  </span>
                </Button>
              );
            })}
          </div>
          )}
        </section>
        );
      })}
    </div>
  );
}
