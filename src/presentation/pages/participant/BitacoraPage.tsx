import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { 
  ChevronRight, 
  User, 
  Clock, 
  BookOpen
} from 'lucide-react';

import { Button } from '../../components/ui/Button.tsx';
import { ContextSidebarSection } from '../../components/layout/ContextSidebar.tsx';
import { OptionImageCard } from '../../components/ui/OptionImageCard.tsx';
import { ProjectCover } from '@presentation/components/admin/ProjectCover';
import { Skeleton } from '@presentation/components/ui/Skeleton';
import { useProjectTimeline } from '@presentation/hooks/admin/useProjectTimeline';
import { useMyProjects } from '@presentation/hooks/projects/useMyProjects';
import { container } from '@infrastructure/di/container';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import type { AdminProjectMember, ProjectTimelineEvent } from '@domain';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '../../components/ui/Modal.tsx';
import { PageWrapper } from '../../components/layout/PageWrapper.tsx';
import { cn } from '@shared/utils';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';

/**
 * BitacoraPage — Interfaz de seguimiento de actividades por integrante
 */

type BitacoraMember = AdminProjectMember & { photoUrl?: string | null };

const memberRoles: Record<string, string> = {
  OWNER: 'Líder de proyecto',
  CO_OWNER: 'Colíder',
  MEMBER: 'Integrante',
  MENTOR: 'Asesor',
  REVIEWER: 'Revisor',
  OBSERVER: 'Observador',
};

function MemberPhoto({ name, photoUrl, className }: { name: string; photoUrl?: string | null; className?: string }) {
  const [failedUrl, setFailedUrl] = useState<string>();
  return (
    <div className={cn('flex items-center justify-center overflow-hidden bg-[var(--color-brand-700)] text-[var(--text-inverse)]', className)}>
      {photoUrl && photoUrl !== failedUrl ? <img src={photoUrl} alt="" className="size-full object-cover object-[center_35%]"
        loading="lazy" onError={() => setFailedUrl(photoUrl)} />
        : <User className="size-2/5 opacity-65" aria-label={`Sin foto de ${name}`} />}
    </div>
  );
}

const historyDate = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Lima' });

const eventLabels: Record<string, string> = {
  PROJECT_CREATED: 'Creación del proyecto',
  PROJECT_UPDATED: 'Actualización del proyecto',
  STATUS_CHANGED: 'Cambio de estado',
  MEMBER_ADDED: 'Incorporación de integrante',
  MEMBER_REMOVED: 'Retiro de integrante',
  MENTOR_ASSIGNED: 'Asignación de asesor',
  MENTOR_INVITED: 'Invitación de asesor',
  MENTOR_REJECTED: 'Rechazo de mentoría',
  STAGE_ADDED: 'Creación de hito',
  STAGE_COMPLETED: 'Hito completado',
  DELIVERABLE_SUBMITTED: 'Entregable enviado',
  DELIVERABLE_EVALUATED: 'Entregable evaluado',
  DOCUMENT_UPLOADED: 'Documento subido',
  DOCUMENT_REMOVED: 'Documento eliminado',
  COMMENT_ADDED: 'Comentario publicado',
  COMMENT_UPDATED: 'Comentario editado',
  COMMENT_REMOVED: 'Comentario eliminado',
  EVALUATED: 'Proyecto evaluado',
  KPI_RECORDED: 'Indicador registrado',
  ARCHIVED: 'Proyecto archivado',
  DELETED: 'Proyecto eliminado',
};

const historyDateTime = new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima',
});

export function BitacoraPage() {
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const { projects, isLoading } = useMyProjects();
  const [chosenProjectId, setSelectedProjectId] = useState<string | null>(null);
  const selectedProject = projects.find(({ id }) => id === chosenProjectId) ?? projects[0];
  const selectedProjectId = selectedProject?.id ?? null;
  const [selectedMember, setSelectedMember] = useState<BitacoraMember | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<ProjectTimelineEvent | null>(null);
  const timeline = useProjectTimeline(selectedProject ?? null, Boolean(selectedMember));
  const [team, setTeam] = useState<{ id: string; members: BitacoraMember[]; error?: string } | null>(null);
  const currentProjectMembers = team?.id === selectedProjectId ? team?.members ?? [] : [];
  const memberEvents = selectedMember
    ? timeline.events.filter((event) => event.projectId === selectedProjectId && event.triggeredBy === selectedMember.userId)
    : [];
  const displayedMember = currentProjectMembers.find(({ id }) => id === selectedMember?.id) ?? selectedMember;

  useEffect(() => {
    if (!selectedProjectId) return;
    const controller = new AbortController();

    void container.projects.getById.execute(selectedProjectId, controller.signal).then(async (project) => {
      if (controller.signal.aborted) return;
      const members = project.members.filter(({ active }) => active);
      setTeam({ id: selectedProjectId, members });
      const profiles = await Promise.all(members.map(async (member) => {
        try {
          const { photoUrl } = await container.users.publicProfile.execute(member.userId, controller.signal);
          return { ...member, photoUrl };
        } catch {
          return member;
        }
      }));
      if (!controller.signal.aborted) setTeam({ id: selectedProjectId, members: profiles });
    }).catch(() => {
      if (!controller.signal.aborted) setTeam({ id: selectedProjectId, members: [], error: 'No se pudieron cargar los integrantes del proyecto.' });
    });

    return () => controller.abort();
  }, [selectedProjectId]);

  // GSAP Animation for Timeline and Cards
  useGSAP(() => {
    // Member cards animation
    if (selectedProjectId && !selectedMember) {
      gsap.fromTo('.member-card',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out', clearProps: 'all' }
      );
    }

  }, { dependencies: [selectedMember, selectedProjectId] });

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setSelectedMember(null);
    setSelectedEvent(null);
  };

  return (
    <div className="flex min-h-full w-full flex-col bg-[var(--surface-base)] md:h-full md:flex-row md:overflow-hidden">
      
      {/* ─── MAIN AREA: Bitacora Content ─── */}
      <main className="flex-1 flex flex-col min-w-0 bg-[var(--surface-base)] md:overflow-y-auto custom-scrollbar">
        
        <PageWrapper
          title={selectedMember ? undefined : "Bitácoras de Auditoría"}
          breadcrumbs={[
            { 
              label: 'Miembros del Equipo', 
              active: !selectedMember,
              href: '#',
            },
            ...(selectedMember ? [{ 
              label: selectedMember.fullName,
              active: true,
              href: '#',
            }] : []),
          ].map((item, i) => ({
            ...item,
            onClick: (e: React.MouseEvent) => {
              e.preventDefault();
              if (i === 0) { setSelectedMember(null); setSelectedEvent(null); }
            }
          })) as any}
          className="pb-20"
        >
          
          {isLoading ? <Skeleton className="h-52 w-full" /> : !selectedProjectId ? (
            
            /* EMPTY STATE: No project selected */
            <div className="h-full flex flex-col items-center justify-center text-center gap-6 max-w-sm mx-auto">
              <div className="w-24 h-24 rounded-[32px] bg-[var(--surface-primary)] shadow-2xl shadow-[var(--shadow-subtle)] flex items-center justify-center text-[var(--text-primary)] border border-[var(--border-subtle)] relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-brand-50)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <BookOpen size={44} strokeWidth={1.5} className="relative" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black text-[var(--text-primary)] tracking-tight">Aún no tienes proyectos</h3>
                <p className="text-sm font-medium text-[var(--text-muted)] leading-relaxed">
                  Aquí aparecerán los integrantes de tus proyectos.
                </p>
              </div>
            </div>

          ) : !selectedMember ? (
            
            team?.id !== selectedProjectId ? <Skeleton className="h-52 w-full" /> : team.error ? (
              <FeedbackAlert type="error" message={team.error} />
            ) : currentProjectMembers.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">El proyecto aún no tiene integrantes activos.</p>
            ) : (
              <div className="grid grid-cols-1 gap-5 pb-10 sm:grid-cols-2 xl:grid-cols-3">
                {currentProjectMembers.map((member) => (
                  <Button key={member.id} type="button" variant="ghost"
                    aria-label={`Ver registro de ${member.fullName}`}
                    onClick={() => setSelectedMember(member)}
                    className="member-card group relative isolate flex h-56 w-full flex-col items-stretch justify-between overflow-hidden rounded-[var(--radius-xl)] bg-[var(--color-brand-800)] p-4 text-left normal-case tracking-normal text-[var(--text-inverse)] sm:h-64">
                    <MemberPhoto name={member.fullName} photoUrl={member.photoUrl} className="absolute inset-0 -z-20" />
                    <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[var(--color-brand-900)]/95 via-transparent to-[var(--color-brand-900)]/95" />
                    <span>
                      <span className="block break-words text-lg font-bold leading-tight">{member.fullName}</span>
                      <span className="mt-1 block break-words text-sm font-medium">{memberRoles[member.role] ?? member.role}</span>
                    </span>
                    <span className="flex items-center justify-between text-sm font-bold">
                      Ver registro <ChevronRight size={18} aria-hidden="true" />
                    </span>
                  </Button>
                ))}
              </div>
            )

          ) : (

            <section className="min-w-0 space-y-4 pb-8" aria-labelledby="bitacora-history-title">
              <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-default)] pb-4">
                <div className="flex min-w-0 items-center gap-3">
                  <MemberPhoto name={selectedMember.fullName} photoUrl={displayedMember?.photoUrl} className="size-12 shrink-0 rounded-full" />
                  <div className="min-w-0">
                    <h2 id="bitacora-history-title" className="text-xl font-bold tracking-tight">Historial de bitácoras</h2>
                    <p className="break-words text-sm text-[var(--text-secondary)]">
                      {selectedMember.fullName} · {memberRoles[selectedMember.role] ?? selectedMember.role}
                    </p>
                  </div>
                </div>
              </header>

              {timeline.isLoading ? <Skeleton className="h-24 w-full" /> : timeline.error ? (
                <FeedbackAlert type="error" message={timeline.error} />
              ) : memberEvents.length === 0 ? (
                <div className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-subtle)] px-4 py-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] bg-[var(--surface-base)] text-[var(--text-secondary)]">
                    <BookOpen size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-semibold">Sin actividad registrada</h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      Las acciones que realice este integrante en el proyecto aparecerán aquí.
                    </p>
                  </div>
                </div>
              ) : (
                <ol className="space-y-3">
                  {memberEvents.map((entry) => (
                    <li key={entry.id} className="bitacora-card relative grid gap-2 pl-6 before:absolute before:bottom-[-1rem] before:left-[7px] before:top-4 before:w-0.5 before:bg-[var(--border-default)] last:before:hidden lg:grid-cols-[7rem_minmax(0,1fr)] lg:items-center lg:gap-3 lg:before:top-0 lg:first:before:top-1/2 lg:last:before:bottom-1/2 lg:last:before:block lg:only:before:hidden">
                      <span aria-hidden="true" className={cn(
                        'absolute left-0 top-1.5 size-4 rounded-full border-2 lg:top-1/2 lg:-translate-y-1/2',
                        'border-[var(--color-warning)] bg-[var(--color-warning)]',
                      )} />
                      <time dateTime={entry.createdAt} className="text-sm font-semibold text-[var(--text-secondary)]">
                        {historyDate.format(new Date(entry.createdAt))}
                      </time>
                      <article className="flex min-w-0 flex-wrap items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-base)] p-3 shadow-[var(--shadow-xs)]">
                        {selectedProject && <ProjectCover project={selectedProject} className="h-14 w-20 shrink-0 sm:h-16 sm:w-28" />}
                        <div className="min-w-0 flex-1 basis-24">
                          <h3 className="break-words text-sm font-bold sm:text-base">{eventLabels[entry.eventType] ?? 'Actividad del proyecto'}</h3>
                          <p className="mt-1 break-words text-sm text-[var(--text-secondary)]">{entry.eventDescription}</p>
                        </div>
                        <Button type="button" variant="navy" size="sm" onClick={() => setSelectedEvent(entry)}
                          aria-label={`Ver registro de ${eventLabels[entry.eventType] ?? 'Actividad del proyecto'}`}
                          className="mentor-raised-action mentor-raised-action--navy ml-auto shrink-0 normal-case tracking-normal">
                          Ver registro <ChevronRight size={16} aria-hidden="true" />
                        </Button>
                      </article>
                    </li>
                  ))}
                </ol>
              )}
            </section>

          )}
        </PageWrapper>
      </main>

      {/* ─── RIGHT SIDEBAR ─── */}
      <aside className={cn("flex shrink-0 flex-col bg-[var(--surface-base)] md:w-[280px] md:border-l md:border-[var(--border-default)] lg:w-[320px]", isMobile && "-order-1")}>
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <ContextSidebarSection title="PROYECTOS ACTIVOS">
            <div className="flex flex-col gap-2">
              {projects.map((project) => (
                <OptionImageCard
                  key={project.id}
                  title={project.name}
                  cover={<ProjectCover project={project} className="absolute inset-0 h-full w-full rounded-none" />}
                  isActive={selectedProjectId === project.id}
                  onClick={() => handleSelectProject(project.id)}
                  activeIndicatorColor="var(--color-warning)"
                  className="h-20"
                />
              ))}
            </div>
          </ContextSidebarSection>
        </div>
      </aside>

      <Modal open={Boolean(selectedEvent)} onOpenChange={(open) => { if (!open) setSelectedEvent(null); }}>
        <ModalContent className="sm:max-w-md">
          <ModalHeader>
            <ModalTitle>{selectedEvent && (eventLabels[selectedEvent.eventType] ?? 'Actividad del proyecto')}</ModalTitle>
            <ModalDescription>{selectedEvent?.eventDescription}</ModalDescription>
          </ModalHeader>
          {selectedEvent && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]">
              <Clock size={16} aria-hidden="true" />
              <time dateTime={selectedEvent.createdAt}>{historyDateTime.format(new Date(selectedEvent.createdAt))}</time>
              <span>· {selectedEvent.triggeredByName}</span>
            </div>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
