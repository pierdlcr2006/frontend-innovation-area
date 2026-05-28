import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { CalendarClock, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { gsap } from '../../lib/gsapConfig';
import type { UserDetail, UserSummary } from '../../features/admin/types';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '../ui/Modal';
import { Skeleton } from '../ui/Skeleton';
import { AdminStatusBadge, AdminUserTypeBadge } from './AdminStatusBadge';

function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('');
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return 'Sin registro';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin registro';

  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function DetailField({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="min-w-0 border-b border-[var(--border-subtle)] py-[var(--space-2)] last:border-b-0 sm:border-b-0 sm:py-0">
      <p className="text-[calc(var(--text-xs)*0.9)] font-bold uppercase tracking-normal text-[var(--text-muted)]">
        {label}
      </p>
      <p className="mt-[var(--space-1)] min-h-5 break-words text-[var(--text-xs)] font-semibold text-[var(--text-primary)]">
        {value || 'No registrado'}
      </p>
    </div>
  );
}

function DetailCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="detail-card rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-subtle)] p-[var(--space-3)] shadow-[var(--shadow-xs)] md:p-[var(--space-4)]">
      <div className="mb-[var(--space-3)] flex items-center gap-[var(--space-3)]">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-brand-500)] text-[var(--text-inverse)]">
          {icon}
        </span>
        <h3 className="text-[var(--text-xs)] font-bold uppercase tracking-normal text-[var(--text-primary)]">
          {title}
        </h3>
      </div>
      {children}
    </section>
  );
}

interface AdminUserDetailModalProps {
  open: boolean;
  summary: UserSummary | null;
  detail: UserDetail | null;
  isLoading: boolean;
  error: string | null;
  onOpenChange: (open: boolean) => void;
}

export function AdminUserDetailModal({
  open,
  summary,
  detail,
  isLoading,
  error,
  onOpenChange,
}: AdminUserDetailModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const displayName = detail?.fullName ?? summary?.fullName ?? 'Detalle de usuario';
  const displayEmail = detail?.institutionalEmail ?? summary?.institutionalEmail ?? '';

  useGSAP(() => {
    if (!open || isLoading || !contentRef.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    gsap.fromTo(
      contentRef.current.querySelectorAll('.detail-card'),
      {
        opacity: 0,
        y: prefersReducedMotion ? 0 : 18,
        scale: prefersReducedMotion ? 1 : 0.98,
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: prefersReducedMotion ? 0.05 : 0.42,
        ease: 'power3.out',
        stagger: prefersReducedMotion ? 0 : 0.06,
      }
    );
  }, { scope: contentRef, dependencies: [open, isLoading, detail?.id], revertOnUpdate: true });

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-h-[92vh] max-w-4xl overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-0 shadow-[var(--shadow-modal)]">
        <div ref={contentRef} className="flex max-h-[92vh] flex-col overflow-hidden">
          <ModalHeader className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-[var(--space-5)] py-[var(--space-4)] pr-[calc(var(--space-16)+var(--space-8))] md:px-[var(--space-6)] md:pr-[calc(var(--space-16)+var(--space-8))]">
            <div className="flex flex-col gap-[var(--space-3)] md:flex-row md:items-center md:justify-between">
              <div className="flex min-w-0 items-center gap-[var(--space-3)]">
                <Avatar fallback={initials(displayName)} size="md" />
                <div className="min-w-0">
                  <ModalTitle className="truncate text-[var(--text-base)] font-bold text-[var(--text-primary)]">
                    {displayName}
                  </ModalTitle>
                  <ModalDescription className="mt-[var(--space-1)] truncate text-[var(--text-xs)] text-[var(--text-muted)]">
                    {displayEmail || 'Información institucional del usuario'}
                  </ModalDescription>
                </div>
              </div>
              {(detail || summary) && (
                <div className="flex flex-wrap items-center gap-[var(--space-2)] md:justify-end">
                  <AdminUserTypeBadge userType={(detail?.userType ?? summary?.userType)!} />
                  <AdminStatusBadge status={(detail?.status ?? summary?.status)!} />
                </div>
              )}
            </div>
          </ModalHeader>

          <div className="overflow-y-auto px-[var(--space-5)] py-[var(--space-4)] md:px-[var(--space-6)]">
            {isLoading ? (
              <div className="space-y-[var(--space-4)]">
                <Skeleton className="h-[132px] rounded-[var(--radius-lg)]" />
                <div className="grid gap-[var(--space-4)] lg:grid-cols-2">
                  <Skeleton className="h-[220px] rounded-[var(--radius-lg)]" />
                  <Skeleton className="h-[220px] rounded-[var(--radius-lg)]" />
                </div>
              </div>
            ) : error ? (
              <div className="rounded-[var(--radius-lg)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-[var(--space-5)] text-[var(--text-sm)] font-bold text-[var(--color-danger)]">
                {error}
              </div>
            ) : detail ? (
              <div className="space-y-[var(--space-4)]">
                <div className="space-y-[var(--space-4)]">
                  <DetailCard title="Contacto" icon={<Mail size={15} aria-hidden="true" />}>
                    <div className="grid gap-x-[var(--space-4)] gap-y-[var(--space-3)] sm:grid-cols-2 lg:grid-cols-4">
                      <DetailField label="Correo institucional" value={detail.institutionalEmail} />
                      <DetailField label="Correo personal" value={detail.personalEmail} />
                      <DetailField label="Teléfono" value={detail.phone} />
                      <DetailField label="Proveedor" value={detail.provider} />
                    </div>
                  </DetailCard>

                  <DetailCard title="Perfil institucional" icon={<UserRound size={15} aria-hidden="true" />}>
                    <div className="grid gap-x-[var(--space-4)] gap-y-[var(--space-3)] sm:grid-cols-2 lg:grid-cols-3">
                      <DetailField label="Nombres" value={detail.firstName} />
                      <DetailField label="Apellidos" value={detail.lastName} />
                      <DetailField label="Sede" value={detail.campusCode} />
                      <DetailField label="Carrera" value={detail.careerCode} />
                      <DetailField label="Área" value={detail.areaCode} />
                      <DetailField label="Tipo" value={detail.userType} />
                    </div>
                  </DetailCard>
                </div>

                <DetailCard title="Roles asignados" icon={<ShieldCheck size={15} aria-hidden="true" />}>
                  {detail.roles.length ? (
                    <div className="flex flex-wrap gap-[var(--space-2)]">
                      {detail.roles.map((role) => (
                        <Badge key={role.code} variant="neutral" className="bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] text-[calc(var(--text-xs)*0.9)] font-bold tracking-normal shadow-[var(--shadow-xs)]">
                          {role.name}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[var(--text-sm)] font-bold text-[var(--text-muted)]">Sin roles asignados.</p>
                  )}
                </DetailCard>

                <DetailCard title="Auditoría" icon={<CalendarClock size={15} aria-hidden="true" />}>
                  <div className="grid gap-[var(--space-3)] md:grid-cols-3">
                    <DetailField label="Creado" value={formatDateTime(detail.createdAt)} />
                    <DetailField label="Actualizado" value={formatDateTime(detail.updatedAt)} />
                    <DetailField label="Último acceso" value={formatDateTime(detail.lastLoginAt)} />
                  </div>
                </DetailCard>
              </div>
            ) : (
              <p className="text-center text-[var(--text-sm)] font-bold text-[var(--text-muted)]">
                Selecciona un usuario para ver su detalle.
              </p>
            )}
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}
