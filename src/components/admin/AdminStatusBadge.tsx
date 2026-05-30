import { Badge, type BadgeProps } from '../ui/Badge';
import type { UserStatus, UserType } from '../../features/admin/types';

const statusVariant: Record<string, NonNullable<BadgeProps['variant']>> = {
  ACTIVE: 'success',
  INACTIVE: 'neutral',
  DISABLED: 'danger',
  PENDING: 'warning',
  ARCHIVED: 'warning',
  DELETED: 'danger',
  ACCEPTED: 'success',
  CANCELLED: 'neutral',
  REJECTED: 'danger',
  EXPIRED: 'neutral',
};

const statusLabel: Record<string, string> = {
  ACTIVE: 'Activo',
  INACTIVE: 'Inactivo',
  DISABLED: 'Deshabilitado',
  PENDING: 'Pendiente',
  ARCHIVED: 'Archivado',
  DELETED: 'Eliminado',
  ACCEPTED: 'Aceptado',
  CANCELLED: 'Cancelado',
  REJECTED: 'Rechazado',
  EXPIRED: 'Expirado',
};

type AdminStatusBadgeProps = Omit<BadgeProps, 'children' | 'variant'> & {
  status?: UserStatus | string | null;
  fallbackStatus?: string;
};

export function AdminStatusBadge({ status, fallbackStatus = 'PENDING', ...props }: AdminStatusBadgeProps) {
  const normalizedStatus = String(status ?? fallbackStatus).toUpperCase();

  return (
    <Badge variant={statusVariant[normalizedStatus] ?? 'neutral'} {...props} appearance="soft">
      {statusLabel[normalizedStatus] ?? normalizedStatus}
    </Badge>
  );
}

export function AdminUserTypeBadge({ userType, ...props }: { userType: UserType } & Omit<BadgeProps, 'children' | 'variant'>) {
  return (
    <Badge variant={userType === 'ADMIN' ? 'role' : 'neutral'} {...props} appearance="soft">
      {userType}
    </Badge>
  );
}

export const PROJECT_STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Borrador' },
  { value: 'SUBMITTED', label: 'Presentado' },
  { value: 'IN_REVIEW', label: 'En revisión' },
  { value: 'APPROVED', label: 'Aprobado' },
  { value: 'REJECTED', label: 'Rechazado' },
  { value: 'INCUBATION', label: 'En incubación' },
  { value: 'COMPLETED', label: 'Completado' },
  { value: 'ARCHIVED', label: 'Archivado' },
] as const;

const projectStatusVariant: Record<string, 'success' | 'warning' | 'danger' | 'neutral' | 'info' | 'role'> = {
  DRAFT: 'neutral',
  SUBMITTED: 'info',
  IN_REVIEW: 'warning',
  APPROVED: 'success',
  REJECTED: 'danger',
  INCUBATION: 'info',
  COMPLETED: 'role',
  ARCHIVED: 'neutral',
};

const projectStatusLabel = PROJECT_STATUS_OPTIONS.reduce<Record<string, string>>((labels, option) => {
  labels[option.value] = option.label;
  return labels;
}, {});

export function ProjectStatusBadge({ status, ...props }: { status: string } & Omit<BadgeProps, 'children' | 'variant'>) {
  const normalizedStatus = String(status).toUpperCase();

  return (
    <Badge variant={projectStatusVariant[normalizedStatus] ?? 'neutral'} {...props} appearance="soft">
      {projectStatusLabel[normalizedStatus] ?? status}
    </Badge>
  );
}

export function InnovationLineStatusBadge({ active, ...props }: { active: boolean } & Omit<BadgeProps, 'children' | 'variant'>) {
  return (
    <Badge variant={active ? 'success' : 'neutral'} {...props} appearance="soft">
      {active ? 'Activa' : 'Inactiva'}
    </Badge>
  );
}
