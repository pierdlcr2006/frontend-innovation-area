import { Badge, type BadgeProps } from '../ui/Badge';
import type { UserStatus, UserType } from '@domain';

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

// ── Postulaciones (project applications) ──
export const APPLICATION_STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Borrador' },
  { value: 'SUBMITTED', label: 'Enviada' },
  { value: 'UNDER_REVIEW', label: 'En revisión' },
  { value: 'OBSERVED', label: 'Observada' },
  { value: 'PRE_SELECTED', label: 'Preseleccionada' },
  { value: 'ACCEPTED', label: 'Aceptada' },
  { value: 'REJECTED', label: 'Rechazada' },
  { value: 'WITHDRAWN', label: 'Retirada' },
  { value: 'CONVERTED_TO_PROJECT', label: 'Convertida en proyecto' },
];

export const APPLICATION_ORIGIN_OPTIONS = [
  { value: 'OPEN_CALL', label: 'Convocatoria abierta' },
  { value: 'TEACHER_REFERRAL', label: 'Referido por docente' },
  { value: 'CHALLENGE', label: 'Reto' },
];

const applicationStatusVariant: Record<string, 'success' | 'warning' | 'danger' | 'neutral' | 'info' | 'role'> = {
  DRAFT: 'neutral',
  SUBMITTED: 'info',
  UNDER_REVIEW: 'warning',
  OBSERVED: 'warning',
  PRE_SELECTED: 'role',
  ACCEPTED: 'success',
  REJECTED: 'danger',
  WITHDRAWN: 'neutral',
  CONVERTED_TO_PROJECT: 'success',
};

const applicationStatusLabel = APPLICATION_STATUS_OPTIONS.reduce<Record<string, string>>((labels, option) => {
  labels[option.value] = option.label;
  return labels;
}, {});

const applicationOriginLabel = APPLICATION_ORIGIN_OPTIONS.reduce<Record<string, string>>((labels, option) => {
  labels[option.value] = option.label;
  return labels;
}, {});

export function applicationOriginText(origin: string): string {
  return applicationOriginLabel[String(origin).toUpperCase()] ?? origin;
}

export function ApplicationStatusBadge({ status, ...props }: { status: string } & Omit<BadgeProps, 'children' | 'variant'>) {
  const normalized = String(status).toUpperCase();
  return (
    <Badge variant={applicationStatusVariant[normalized] ?? 'neutral'} {...props} appearance="soft">
      {applicationStatusLabel[normalized] ?? status}
    </Badge>
  );
}

// ── Importación masiva de usuarios ──
const userImportBatchStatusVariant: Record<string, 'success' | 'warning' | 'danger' | 'neutral' | 'info' | 'role'> = {
  VALIDATED: 'info',
  PROCESSING: 'warning',
  COMPLETED: 'success',
  COMPLETED_WITH_ERRORS: 'warning',
  FAILED: 'danger',
};

const userImportBatchStatusLabel: Record<string, string> = {
  VALIDATED: 'Validado',
  PROCESSING: 'Procesando',
  COMPLETED: 'Completado',
  COMPLETED_WITH_ERRORS: 'Con errores',
  FAILED: 'Falló',
};

export function UserImportBatchStatusBadge({ status, ...props }: { status: string } & Omit<BadgeProps, 'children' | 'variant'>) {
  const normalized = String(status).toUpperCase();
  return (
    <Badge variant={userImportBatchStatusVariant[normalized] ?? 'neutral'} {...props} appearance="soft">
      {userImportBatchStatusLabel[normalized] ?? status}
    </Badge>
  );
}

const userImportRowStatusVariant: Record<string, 'success' | 'warning' | 'danger' | 'neutral' | 'info' | 'role'> = {
  VALID: 'info',
  INVALID: 'danger',
  CREATED: 'success',
  FAILED: 'danger',
  SKIPPED: 'warning',
};

const userImportRowStatusLabel: Record<string, string> = {
  VALID: 'Válido',
  INVALID: 'Inválido',
  CREATED: 'Creado',
  FAILED: 'Falló',
  SKIPPED: 'Omitido',
};

export function UserImportRowStatusBadge({ status, ...props }: { status: string } & Omit<BadgeProps, 'children' | 'variant'>) {
  const normalized = String(status).toUpperCase();
  return (
    <Badge variant={userImportRowStatusVariant[normalized] ?? 'neutral'} {...props} appearance="soft">
      {userImportRowStatusLabel[normalized] ?? status}
    </Badge>
  );
}

// ── Mentoría del docente ──
const assignmentStatus: Record<string, { label: string; variant: 'success' | 'warning' | 'danger' | 'neutral' }> = {
  PENDING: { label: 'Pendiente', variant: 'warning' },
  ACCEPTED: { label: 'Aceptada', variant: 'success' },
  REJECTED: { label: 'Rechazada', variant: 'danger' },
  SUPERSEDED: { label: 'Reemplazada', variant: 'neutral' },
};

export function MentorAssignmentStatusBadge({ status, ...props }: { status: string } & Omit<BadgeProps, 'children' | 'variant'>) {
  const meta = assignmentStatus[String(status).toUpperCase()];
  return (
    <Badge variant={meta?.variant ?? 'neutral'} {...props} appearance="soft">
      {meta?.label ?? status}
    </Badge>
  );
}

const sessionStatus: Record<string, { label: string; variant: 'info' | 'success' | 'neutral' }> = {
  SCHEDULED: { label: 'Programada', variant: 'info' },
  DONE: { label: 'Realizada', variant: 'success' },
  CANCELLED: { label: 'Cancelada', variant: 'neutral' },
};

export function MentorSessionStatusBadge({ status, ...props }: { status: string } & Omit<BadgeProps, 'children' | 'variant'>) {
  const meta = sessionStatus[String(status).toUpperCase()];
  return (
    <Badge variant={meta?.variant ?? 'neutral'} {...props} appearance="soft">
      {meta?.label ?? status}
    </Badge>
  );
}

// ── Entregables ──
const deliverableStatus: Record<string, { label: string; variant: 'success' | 'warning' | 'info' | 'neutral' }> = {
  PENDING: { label: 'Sin entregar', variant: 'neutral' },
  SUBMITTED: { label: 'Por evaluar', variant: 'info' },
  APPROVED: { label: 'Aprobado', variant: 'success' },
  CHANGES_REQUESTED: { label: 'Requiere cambios', variant: 'warning' },
};

export function DeliverableStatusBadge({ status, ...props }: { status: string } & Omit<BadgeProps, 'children' | 'variant'>) {
  const meta = deliverableStatus[String(status).toUpperCase()];
  return (
    <Badge variant={meta?.variant ?? 'neutral'} {...props} appearance="soft">
      {meta?.label ?? status}
    </Badge>
  );
}
