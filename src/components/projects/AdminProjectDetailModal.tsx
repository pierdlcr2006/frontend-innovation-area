import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { Calendar, Users, MapPin, Milestone, FolderKanban } from 'lucide-react';
import { gsap } from '../../lib/gsapConfig';
import type { AdminProjectDetail, AdminProjectSummary } from '../../features/admin/types';
import { Badge } from '../ui/Badge';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '../ui/Modal';
import { Skeleton } from '../ui/Skeleton';
import { getInnovationLineLabel } from '../../lib/utils';

// Local project status configuration for visual consistency
const statusColors: Record<string, { label: string; color: string; bg: string }> = {
  DRAFT: { label: 'Borrador', color: 'var(--text-muted)', bg: 'var(--surface-subtle)' },
  SUBMITTED: { label: 'Presentado', color: 'var(--color-accent-600)', bg: 'var(--surface-subtle)' },
  IN_REVIEW: { label: 'En revisión', color: 'var(--color-warning)', bg: 'var(--color-warning-bg)' },
  APPROVED: { label: 'Aprobado', color: 'var(--color-success)', bg: 'var(--color-success-bg)' },
  REJECTED: { label: 'Rechazado', color: 'var(--color-danger)', bg: 'var(--color-danger-bg)' },
  INCUBATION: { label: 'En incubación', color: 'var(--color-accent-600)', bg: 'var(--surface-subtle)' },
  COMPLETED: { label: 'Completado', color: 'var(--color-brand-500)', bg: 'var(--color-brand-50)' },
  ARCHIVED: { label: 'Archivado', color: 'var(--text-muted)', bg: 'var(--surface-subtle)' },
};

function ProjectStatusBadge({ status }: { status: string }) {
  const norm = String(status).toUpperCase();
  const config = statusColors[norm] || { label: status, color: 'var(--text-muted)', bg: 'var(--surface-subtle)' };
  
  return (
    <span
      style={{ color: config.color, backgroundColor: config.bg }}
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-[var(--tracking-label)]"
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: config.color }} />
      {config.label}
    </span>
  );
}

function formatDate(value: string | null | undefined) {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function DetailField({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="min-w-0 border-b border-[var(--border-subtle)] py-[var(--space-2)] last:border-b-0">
      <p className="text-[calc(var(--text-xs)*0.9)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
        {label}
      </p>
      <p className="mt-[var(--space-1)] break-words text-[var(--text-xs)] font-semibold text-[var(--text-primary)]">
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

interface AdminProjectDetailModalProps {
  open: boolean;
  summary: AdminProjectSummary | null;
  detail: AdminProjectDetail | null;
  isLoading: boolean;
  error: string | null;
  onOpenChange: (open: boolean) => void;
}

export function AdminProjectDetailModal({
  open,
  summary,
  detail,
  isLoading,
  error,
  onOpenChange,
}: AdminProjectDetailModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const displayProject = detail ?? summary;
  const projectName = displayProject?.name ?? 'Detalle del Proyecto';
  const lineLabel = displayProject?.innovationLineId 
    ? getInnovationLineLabel(displayProject.innovationLineId) 
    : 'Línea de Innovación';

  useGSAP(() => {
    if (!open || isLoading || !contentRef.current) return;

    gsap.fromTo(
      contentRef.current.querySelectorAll('.detail-card'),
      { opacity: 0, y: 15, scale: 0.99 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.35,
        ease: 'power2.out',
        stagger: 0.05,
      }
    );
  }, { scope: contentRef, dependencies: [open, isLoading, detail?.id], revertOnUpdate: true });

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-h-[92vh] max-w-5xl overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-0 shadow-[var(--shadow-modal)]">
        <div ref={contentRef} className="flex max-h-[92vh] flex-col overflow-hidden">
          {/* Modal Header */}
          <ModalHeader className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-[var(--space-6)] py-[var(--space-4)] pr-[calc(var(--space-16)+var(--space-8))]">
            <div className="flex flex-col gap-[var(--space-2)] sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-[var(--space-3)]">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-brand-100)] text-[var(--color-brand-700)]">
                  <FolderKanban size={20} />
                </span>
                <div className="min-w-0">
                  <ModalTitle className="truncate text-[var(--text-base)] font-black text-[var(--text-primary)]">
                    {projectName}
                  </ModalTitle>
                  <ModalDescription className="mt-0.5 truncate text-[var(--text-xs)] font-bold text-[var(--text-muted)]">
                    {lineLabel}
                  </ModalDescription>
                </div>
              </div>
              {displayProject && (
                <div className="flex flex-wrap items-center gap-[var(--space-2)] sm:justify-end">
                  <ProjectStatusBadge status={displayProject.status} />
                </div>
              )}
            </div>
          </ModalHeader>

          {/* Modal Body */}
          <div className="overflow-y-auto px-[var(--space-6)] py-[var(--space-5)]">
            {isLoading ? (
              <div className="space-y-[var(--space-4)]">
                <Skeleton className="h-[120px] rounded-[var(--radius-lg)]" />
                <div className="grid gap-[var(--space-4)] md:grid-cols-2">
                  <Skeleton className="h-[220px] rounded-[var(--radius-lg)]" />
                  <Skeleton className="h-[220px] rounded-[var(--radius-lg)]" />
                </div>
              </div>
            ) : error ? (
              <div className="rounded-[var(--radius-lg)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-[var(--space-4)] text-[var(--text-sm)] font-bold text-[var(--color-danger)]">
                {error}
              </div>
            ) : detail ? (
              <div className="space-y-[var(--space-4)]">
                {/* Section 1: Overview */}
                <div className="grid gap-[var(--space-4)] md:grid-cols-3">
                  <DetailCard title="Información General" icon={<MapPin size={14} />} className="md:col-span-2">
                    <div className="grid gap-x-[var(--space-4)] gap-y-[var(--space-2)] sm:grid-cols-2">
                      <DetailField label="Sede" value={detail.campusCode} />
                      <DetailField label="Carrera Académica" value={detail.careerCode} />
                      <DetailField label="Visibilidad" value={detail.visibility === 'PUBLIC' ? 'Público' : 'Privado'} />
                      <DetailField label="ID Proyecto" value={detail.id} />
                    </div>
                  </DetailCard>

                  <DetailCard title="Cronograma" icon={<Calendar size={14} />}>
                    <div className="space-y-[var(--space-2)]">
                      <DetailField label="Fecha de Inicio" value={formatDate(detail.startDate)} />
                      <DetailField label="Fecha de Fin" value={formatDate(detail.endDate)} />
                    </div>
                  </DetailCard>
                </div>

                {/* Section 2: Summaries */}
                <div className="grid gap-[var(--space-4)] md:grid-cols-2">
                  <DetailCard title="Resumen Ejecutivo" icon={<FolderKanban size={14} />}>
                    <p className="text-[var(--text-xs)] leading-relaxed text-[var(--text-secondary)] font-medium whitespace-pre-line">
                      {detail.executiveSummary || 'Sin resumen ejecutivo registrado.'}
                    </p>
                  </DetailCard>

                  <DetailCard title="Descripción Completa" icon={<Milestone size={14} />}>
                    <p className="text-[var(--text-xs)] leading-relaxed text-[var(--text-secondary)] font-medium whitespace-pre-line">
                      {detail.description || 'Sin descripción detallada registrada.'}
                    </p>
                  </DetailCard>
                </div>

                {/* Section 3: Team and Roadmap */}
                <div className="grid gap-[var(--space-4)] md:grid-cols-2">
                  {/* Team Members Card */}
                  <DetailCard title="Equipo de Trabajo" icon={<Users size={14} />}>
                    {detail.members && detail.members.length > 0 ? (
                      <div className="divide-y divide-[var(--border-subtle)] max-h-[220px] overflow-y-auto pr-1">
                        {detail.members.map((member) => (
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

                  {/* Roadmap Stages Card */}
                  <DetailCard title="Roadmap y Etapas" icon={<Milestone size={14} />}>
                    {detail.stages && detail.stages.length > 0 ? (
                      <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                        {detail.stages.map((stage, idx) => (
                          <div key={stage.id} className="flex gap-3 relative">
                            {/* Line connecting milestones */}
                            {idx < detail.stages.length - 1 && (
                              <div className="absolute left-[9px] top-[18px] bottom-[-18px] w-0.5 bg-[var(--border-default)]" />
                            )}
                            {/* Milestone circle indicator */}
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
            ) : (
              <p className="text-center text-[var(--text-sm)] font-bold text-[var(--text-muted)] py-8">
                No se pudo cargar la información del proyecto.
              </p>
            )}
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}
export default AdminProjectDetailModal;
