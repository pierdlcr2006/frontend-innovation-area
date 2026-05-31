import { useRef, useEffect, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { 
  CalendarClock, 
  Mail, 
  ShieldCheck, 
  UserRound, 
  UsersRound, 
  Tag, 
  Calendar, 
  Users, 
  MapPin, 
  Milestone, 
  FolderKanban 
} from 'lucide-react';
import { gsap } from '../../lib/gsapConfig';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '../ui/Modal';
import { Skeleton } from '../ui/Skeleton';
import { 
  AdminStatusBadge, 
  AdminUserTypeBadge, 
  ProjectStatusBadge 
} from './AdminStatusBadge';
import { getInnovationLineLabel } from '../../lib/utils';

// Helper functions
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

function formatDate(value: string | null | undefined) {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

// Subcomponents
function DetailField({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div className="min-w-0 border-b border-[var(--border-subtle)] py-[var(--space-2)] last:border-b-0 sm:border-b-0 sm:py-0">
      <p className="text-[calc(var(--text-xs)*0.9)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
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
  className = '',
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`detail-card rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-subtle)]/50 p-[var(--space-4)] shadow-[var(--shadow-xs)] ${className}`}>
      <div className="mb-[var(--space-3)] flex items-center gap-[var(--space-2)] border-b border-[var(--border-subtle)] pb-2">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-brand-700)] text-[var(--text-inverse)]">
          {icon}
        </span>
        <h3 className="text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
          {title}
        </h3>
      </div>
      {children}
    </section>
  );
}

interface AdminDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: 'user' | 'team' | 'project';
  isLoading: boolean;
  error?: string | null;
  summary: any;
  detail: any;
}

export function AdminDetailModal({
  open,
  onOpenChange,
  type,
  isLoading,
  error,
  summary,
  detail,
}: AdminDetailModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const activeDetail = detail ?? summary;

  // Stagger reveal animation for detail cards
  useGSAP(() => {
    if (!open || isLoading || !contentRef.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    gsap.fromTo(
      contentRef.current.querySelectorAll('.detail-card'),
      {
        opacity: 0,
        y: prefersReducedMotion ? 0 : 15,
        scale: prefersReducedMotion ? 1 : 0.99,
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: prefersReducedMotion ? 0.05 : 0.35,
        ease: 'power2.out',
        stagger: prefersReducedMotion ? 0 : 0.05,
      }
    );
  }, { scope: contentRef, dependencies: [open, isLoading, activeDetail?.id], revertOnUpdate: true });

  useEffect(() => {
    if (!isLoading && open) {
      // Trigger a resize event to force libraries (like React Joyride) to recalculate positions
      const timer = window.setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
      }, 150);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isLoading, open]);

  // 1. Render Header based on type
  const renderHeader = () => {
    if (!activeDetail) {
      return (
        <ModalHeader className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-[var(--space-6)] py-[var(--space-4)]">
          <ModalTitle className="text-lg font-black text-[var(--text-primary)]">
            Detalle
          </ModalTitle>
        </ModalHeader>
      );
    }

    if (type === 'user') {
      const displayName = activeDetail.fullName ?? 'Detalle de usuario';
      const displayEmail = activeDetail.institutionalEmail ?? '';
      return (
        <ModalHeader className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-[var(--space-6)] py-[var(--space-4)] pr-[calc(var(--space-16)+var(--space-8))]">
          <div className="flex flex-col gap-[var(--space-3)] md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 items-center gap-[var(--space-3)]">
              <Avatar fallback={initials(displayName)} size="md" />
              <div className="min-w-0" data-tour="admin.users.detail-header">
                <ModalTitle className="truncate text-[var(--text-base)] font-bold text-[var(--text-primary)]">
                  {displayName}
                </ModalTitle>
                <ModalDescription className="mt-[var(--space-1)] truncate text-[var(--text-xs)] text-[var(--text-muted)]">
                  {displayEmail || 'Información institucional del usuario'}
                </ModalDescription>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-[var(--space-2)] md:justify-end">
              <AdminUserTypeBadge userType={activeDetail.userType} />
              <AdminStatusBadge status={activeDetail.status} />
            </div>
          </div>
        </ModalHeader>
      );
    }

    if (type === 'team') {
      return (
        <ModalHeader className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-[var(--space-6)] py-[var(--space-4)] pr-[calc(var(--space-16)+var(--space-8))]">
          <div className="flex flex-col gap-[var(--space-3)] md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 items-center gap-[var(--space-3)]">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-brand-100)] text-[var(--color-brand-700)]">
                <UsersRound size={20} />
              </span>
              <div className="min-w-0">
                <ModalTitle className="text-lg font-black text-[var(--text-primary)]">
                  {activeDetail.name ?? 'Detalle de team'}
                </ModalTitle>
                <ModalDescription className="mt-1 text-[var(--text-xs)] text-[var(--text-muted)]">
                  {activeDetail.description || 'Información base del team de colaboración institucional.'}
                </ModalDescription>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-[var(--space-2)] md:justify-end">
              <AdminStatusBadge status={activeDetail.status} fallbackStatus="ACTIVE" />
            </div>
          </div>
        </ModalHeader>
      );
    }

    if (type === 'project') {
      const projectName = activeDetail.name ?? 'Detalle del Proyecto';
      const lineLabel = activeDetail.innovationLineId 
        ? getInnovationLineLabel(activeDetail.innovationLineId) 
        : 'Línea de Innovación';
      return (
        <ModalHeader className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-[var(--space-6)] py-[var(--space-4)] pr-[calc(var(--space-16)+var(--space-8))]">
          <div className="flex flex-col gap-[var(--space-2)] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-[var(--space-3)]">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-brand-100)] text-[var(--color-brand-700)]">
                <FolderKanban size={20} />
              </span>
              <div className="min-w-0" data-tour="admin.projects.detail-header">
                <ModalTitle className="truncate text-[var(--text-base)] font-black text-[var(--text-primary)]">
                  {projectName}
                </ModalTitle>
                <ModalDescription className="mt-0.5 truncate text-[var(--text-xs)] font-bold text-[var(--text-muted)]">
                  {lineLabel}
                </ModalDescription>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-[var(--space-2)] sm:justify-end">
              <ProjectStatusBadge status={activeDetail.status} />
            </div>
          </div>
        </ModalHeader>
      );
    }

    return null;
  };

  // 2. Render Body content based on type
  const renderBody = () => {
    if (isLoading) {
      return (
        <div className="space-y-[var(--space-4)]">
          <Skeleton className="h-[130px] rounded-[var(--radius-lg)]" />
          <div className="grid gap-[var(--space-4)] md:grid-cols-2">
            <Skeleton className="h-[200px] rounded-[var(--radius-lg)]" />
            <Skeleton className="h-[200px] rounded-[var(--radius-lg)]" />
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-[var(--space-5)] text-[var(--text-sm)] font-bold text-[var(--color-danger)]">
          {error}
        </div>
      );
    }

    if (!detail && !summary) {
      return (
        <p className="text-center text-[var(--text-sm)] font-bold text-[var(--text-muted)]">
          Selecciona un registro para ver su detalle.
        </p>
      );
    }

    // Since users and projects split summary and detailed data, we priorize the full detail payload
    const data = detail ?? summary;

    if (type === 'user') {
      return (
        <div className="space-y-[var(--space-4)]">
          <div className="space-y-[var(--space-4)]">
            <DetailCard title="Contacto" icon={<Mail size={15} aria-hidden="true" />}>
              <div className="grid gap-x-[var(--space-4)] gap-y-[var(--space-3)] sm:grid-cols-2 lg:grid-cols-4">
                <DetailField label="Correo institucional" value={data.institutionalEmail} />
                <DetailField label="Correo personal" value={data.personalEmail} />
                <DetailField label="Teléfono" value={data.phone} />
                <DetailField label="Proveedor" value={data.provider} />
              </div>
            </DetailCard>

            <DetailCard title="Perfil institucional" icon={<UserRound size={15} aria-hidden="true" />}>
              <div className="grid gap-x-[var(--space-4)] gap-y-[var(--space-3)] sm:grid-cols-2 lg:grid-cols-3">
                <DetailField label="Nombres" value={data.firstName} />
                <DetailField label="Apellidos" value={data.lastName} />
                <DetailField label="Sede" value={data.campusCode} />
                <DetailField label="Carrera" value={data.careerCode} />
                <DetailField label="Área" value={data.areaCode} />
                <DetailField label="Tipo" value={data.userType} />
              </div>
            </DetailCard>
          </div>

          <DetailCard title="Roles asignados" icon={<ShieldCheck size={15} aria-hidden="true" />}>
            {data.roles?.length ? (
              <div className="flex flex-wrap gap-[var(--space-2)]">
                {data.roles.map((role: any) => (
                  <Badge key={role.code ?? role} variant="neutral" className="bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] text-[calc(var(--text-xs)*0.9)] font-bold tracking-normal shadow-[var(--shadow-xs)]">
                    {role.name ?? role}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-[var(--text-sm)] font-bold text-[var(--text-muted)]">Sin roles asignados.</p>
            )}
          </DetailCard>

          <DetailCard title="Auditoría" icon={<CalendarClock size={15} aria-hidden="true" />}>
            <div className="grid gap-[var(--space-3)] md:grid-cols-3">
              <DetailField label="Creado" value={formatDateTime(data.createdAt)} />
              <DetailField label="Actualizado" value={formatDateTime(data.updatedAt)} />
              <DetailField label="Último acceso" value={formatDateTime(data.lastLoginAt)} />
            </div>
          </DetailCard>
        </div>
      );
    }

    if (type === 'team') {
      const normalizedStatus = (data.status ?? 'ACTIVE').toUpperCase();
      const assignedProject = data.project ?? summary?.project ?? null;
      return (
        <div className="space-y-[var(--space-4)]">
          <DetailCard title="Información institucional" icon={<UsersRound size={16} aria-hidden="true" />}>
            <div className="grid gap-[var(--space-4)] sm:grid-cols-2">
              <DetailField label="Sede" value={data.campusCode} />
              <DetailField label="Estado" value={normalizedStatus} />
            </div>
          </DetailCard>

          <DetailCard title="Proyecto Asignado" icon={<FolderKanban size={16} aria-hidden="true" />}>
            {assignedProject ? (
              <div className="space-y-[var(--space-2)]">
                <p className="text-sm font-black text-[var(--text-primary)]">
                  {assignedProject.name}
                </p>
                {assignedProject.description && (
                  <p className="text-[var(--text-xs)] font-semibold text-[var(--text-muted)] leading-relaxed">
                    {assignedProject.description}
                  </p>
                )}
                <div className="pt-1">
                  <ProjectStatusBadge status={assignedProject.status} />
                </div>
              </div>
            ) : (
              <p className="text-sm font-bold text-[var(--text-muted)]">Sin proyecto asignado.</p>
            )}
          </DetailCard>

          <DetailCard title="Tags" icon={<Tag size={16} aria-hidden="true" />}>
            {data.tags?.length ? (
              <div className="flex flex-wrap gap-[var(--space-2)]">
                {data.tags.map((tag: string) => (
                  <Badge key={tag} variant="neutral" className="bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] text-xs font-black">
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm font-bold text-[var(--text-muted)]">Sin tags registrados.</p>
            )}
          </DetailCard>
        </div>
      );
    }

    if (type === 'project') {
      return (
        <div className="space-y-[var(--space-4)]">
          {/* General and Timeline */}
          <div className="grid gap-[var(--space-4)] md:grid-cols-3">
            <DetailCard title="Información General" icon={<MapPin size={14} />} className="md:col-span-2">
              <div className="grid gap-x-[var(--space-4)] gap-y-[var(--space-2)] sm:grid-cols-2">
                <DetailField label="Sede" value={data.campusCode} />
                <DetailField label="Carrera Académica" value={data.careerCode} />
                <DetailField label="Visibilidad" value={data.visibility === 'PUBLIC' ? 'Público' : 'Privado'} />
                <DetailField label="ID Proyecto" value={data.id} />
              </div>
            </DetailCard>

            <DetailCard title="Cronograma" icon={<Calendar size={14} />}>
              <div className="space-y-[var(--space-2)]">
                <DetailField label="Fecha de Inicio" value={formatDate(data.startDate)} />
                <DetailField label="Fecha de Fin" value={formatDate(data.endDate)} />
              </div>
            </DetailCard>
          </div>

          {/* Summaries */}
          <div className="grid gap-[var(--space-4)] md:grid-cols-2">
            <DetailCard title="Resumen Ejecutivo" icon={<FolderKanban size={14} />}>
              <p className="text-[var(--text-xs)] leading-relaxed text-[var(--text-secondary)] font-medium whitespace-pre-line">
                {data.executiveSummary || 'Sin resumen ejecutivo registrado.'}
              </p>
            </DetailCard>

            <DetailCard title="Descripción Completa" icon={<Milestone size={14} />}>
              <p className="text-[var(--text-xs)] leading-relaxed text-[var(--text-secondary)] font-medium whitespace-pre-line">
                {data.description || 'Sin descripción detallada registrada.'}
              </p>
            </DetailCard>
          </div>

          {/* Team and Roadmap */}
          <div className="grid gap-[var(--space-4)] md:grid-cols-2">
            <DetailCard title="Equipo de Trabajo" icon={<Users size={14} />}>
              {data.members && data.members.length > 0 ? (
                <div className="divide-y divide-[var(--border-subtle)] max-h-[220px] overflow-y-auto pr-1">
                  {data.members.map((member: any) => (
                    <div key={member.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[var(--text-xs)] font-bold text-[var(--text-primary)] truncate">
                          {member.fullName}
                        </p>
                        <p className="text-[10px] text-[var(--text-muted)] truncate">
                          {member.email}
                        </p>
                      </div>
                      <Badge variant={member.role.toLowerCase().includes('líder') ? 'role' : 'neutral'} className="text-[9px] px-2 py-0.5 rounded-full shrink-0 font-bold uppercase tracking-wider">
                        {member.role}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[var(--text-xs)] font-semibold text-[var(--text-muted)] text-center py-4">
                  Sin integrantes registrados en el equipo.
                </p>
              )}
            </DetailCard>

            <DetailCard title="Roadmap y Etapas" icon={<Milestone size={14} />}>
              {data.stages && data.stages.length > 0 ? (
                <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                  {data.stages.map((stage: any, idx: number) => (
                    <div key={stage.id} className="flex gap-3 relative">
                      {idx < data.stages.length - 1 && (
                        <div className="absolute left-[9px] top-[18px] bottom-[-18px] w-0.5 bg-[var(--border-default)]" />
                      )}
                      <div className={`mt-1 h-5 w-5 rounded-full border-2 shrink-0 flex items-center justify-center text-[10px] font-bold ${
                        stage.completed 
                          ? 'bg-[var(--color-success-bg)] border-[var(--color-success)] text-[var(--color-success)]' 
                          : 'bg-[var(--surface-base)] border-[var(--border-strong)] text-[var(--text-muted)]'
                      }`}>
                        {stage.orderIndex}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-[var(--text-xs)] font-bold text-[var(--text-primary)]">
                          {stage.name}
                        </h4>
                        {stage.description && (
                          <p className="text-[10px] text-[var(--text-muted)] mt-0.5 line-clamp-2">
                            {stage.description}
                          </p>
                        )}
                        <p className="text-[9px] font-semibold text-[var(--text-muted)] mt-1 uppercase tracking-tight">
                          {formatDate(stage.startDate)} - {formatDate(stage.endDate)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[var(--text-xs)] font-semibold text-[var(--text-muted)] text-center py-4">
                  Sin etapas de ruta registradas.
                </p>
              )}
            </DetailCard>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        data-tour={type === 'project' ? 'admin.projects.detail-modal' : type === 'user' ? 'admin.users.detail-modal' : undefined}
        className="max-h-[92vh] !max-w-[calc(100vw-var(--space-8))] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-0 shadow-[var(--shadow-modal)] md:!max-w-3xl lg:!max-w-[min(68vw,920px)]"
      >
        <div ref={contentRef} className="flex max-h-[92vh] flex-col overflow-hidden">
          {renderHeader()}
          
          <div className="min-h-0 flex-1 overflow-y-auto px-[var(--space-6)] py-[var(--space-5)]">
            {renderBody()}
          </div>

          <div data-modal-step className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="outlined"
              onClick={() => onOpenChange(false)}
              className="h-9 px-4 text-xs font-bold shadow-none"
            >
              Cerrar
            </Button>
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}
