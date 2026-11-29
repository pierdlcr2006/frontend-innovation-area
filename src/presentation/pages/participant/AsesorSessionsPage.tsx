import { useMemo, useState } from 'react';
import { Calendar, ChevronLeft, Clock, ExternalLink, FileText, Search } from 'lucide-react';
import { isMobileOnly } from 'react-device-detect';
import { useMediaQuery } from 'react-responsive';
import type { MentorSession } from '@domain';
import { container } from '@infrastructure/di/container';
import { ProjectCover } from '@presentation/components/admin/ProjectCover';
import { AdminProjectDocumentViewer, safeDocumentLink } from '@presentation/components/admin/AdminProjectDocumentViewer';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { Button } from '@presentation/components/ui/Button';
import { Card } from '@presentation/components/ui/Card';
import { DocumentSheet } from '@presentation/components/ui/DocumentSheet';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Modal, ModalContent, ModalDescription, ModalTitle, ModalTrigger } from '@presentation/components/ui/Modal';
import { Loading } from '@presentation/components/ui/Spinner';
import { OptionImageCard } from '@presentation/components/ui/OptionImageCard';
import { useStudentResource } from '@presentation/hooks/participant/useStudentWorkspace';
import { useMyProjects } from '@presentation/hooks/projects/useMyProjects';
import { useProjectDocuments } from '@presentation/hooks/projects/useProjectDocuments';
import { cn } from '@shared/utils';

const zone = { timeZone: 'America/Lima' };
const date = new Intl.DateTimeFormat('es-PE', { ...zone, dateStyle: 'long' });
const hour = new Intl.DateTimeFormat('es-PE', { ...zone, hour: '2-digit', minute: '2-digit', hour12: false });
const modalities: Record<string, string> = { ONLINE: 'Virtual', IN_PERSON: 'Presencial', HYBRID: 'Híbrida' };

function meetingLink(value?: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function hasMinutes(session: MentorSession) {
  return Boolean(session.minutesText || session.attendeeNotes || session.commitments
    || session.agreements || session.followUpDate || session.minutesDocumentId);
}

export function AsesorSessionsPage() {
  const narrow = useMediaQuery({ maxWidth: 767 });
  const isMobile = narrow || isMobileOnly;
  const { projects, isLoading: loadingProjects } = useMyProjects();
  const [projectChoice, setSelectedProjectId] = useState('');
  const selectedProjectId = projects.find(({ id }) => id === projectChoice)?.id ?? projects[0]?.id;
  const [attempt, setAttempt] = useState(0);
  const [showProjectList, setShowProjectList] = useState(false);
  const [activeTab, setActiveTab] = useState<'sessions' | 'actas'>('sessions');
  const [selectedActaId, setSelectedActaId] = useState<string | null>(null);

  const load = useMemo(() => selectedProjectId
    ? (signal: AbortSignal) => container.mentors.listProjectSessions.execute(selectedProjectId, signal)
    : undefined, [selectedProjectId, attempt]);
  const sessions = useStudentResource(load);
  const projectSessions = (sessions.data ?? [])
    .filter((session) => session.status === 'SCHEDULED' && Date.parse(session.endsAt) > Date.now())
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const projectActas = (sessions.data ?? [])
    .filter((session) => session.status !== 'CANCELLED' && hasMinutes(session))
    .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));
  const selectedActa = projectActas.find(({ id }) => id === selectedActaId);

  return (
    <div className="flex flex-col md:flex-row h-full overflow-hidden bg-[var(--surface-base)]">
      
      {/* ─── MAIN AREA ─── */}
      <main className={cn(
        "flex-1 flex flex-col min-w-0 bg-[var(--surface-page)] overflow-y-auto custom-scrollbar transition-all",
        isMobile && showProjectList ? "hidden" : "flex"
      )}>
        <PageWrapper
          title={selectedActa ? "Detalle de Acta" : "Sesiones y Actas"}
          breadcrumbs={selectedActa ? [
            { label: 'Sesiones y Actas', onClick: () => setSelectedActaId(null) },
            { label: 'Acta', active: true }
          ] : [
            { label: 'Sesiones y Actas', active: true }
          ]}
          className="flex-1 flex flex-col"
          action={
            isMobile && (
              <Button variant="ghost" size="sm" onClick={() => setShowProjectList(true)} className="bg-[var(--surface-base)] border border-[var(--border-subtle)]">
                <Search size={16} className="mr-1" />
                Proyectos
              </Button>
            )
          }
        >
          <div className="sm:px-6 pb-12 max-w-5xl mx-auto w-full">
            
            {loadingProjects || sessions.loading ? (
              <Loading message="Cargando sesiones…" />
            ) : sessions.failed ? (
              <div className="space-y-3">
                <FeedbackAlert type="error" message="No se pudieron cargar las sesiones del proyecto." />
                <Button variant="outlined" onClick={() => setAttempt((value) => value + 1)}>Reintentar</Button>
              </div>
            ) : !selectedProjectId ? (
              <EmptyState icon={Calendar} title="Aún no tienes proyectos" description="Las sesiones se muestran por proyecto." />
            ) : !selectedActa ? (
              <>
                {/* Tabs */}
                <div className="flex flex-wrap p-1 bg-[var(--surface-subtle)] rounded-[var(--radius-lg)] w-fit mb-8">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveTab('sessions')}
                    className={cn(
                      "min-h-10 px-3 sm:px-6 rounded-[var(--radius-md)] text-sm normal-case tracking-normal flex items-center gap-2",
                      activeTab === 'sessions' 
                        ? "bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]" 
                        : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                    )}
                  >
                    <Calendar size={18} />
                    Próximas Sesiones
                    {projectSessions.length > 0 && (
                      <span className="w-5 h-5 rounded-full bg-[var(--color-brand-500)] text-[var(--text-inverse)] text-[10px] flex items-center justify-center ml-1">
                        {projectSessions.length}
                      </span>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveTab('actas')}
                    className={cn(
                      "min-h-10 px-3 sm:px-6 rounded-[var(--radius-md)] text-sm normal-case tracking-normal flex items-center gap-2",
                      activeTab === 'actas' 
                        ? "bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]" 
                        : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                    )}
                  >
                    <FileText size={18} />
                    Historial de Actas
                  </Button>
                </div>

                {/* Tab Content */}
                <div >
                  {activeTab === 'sessions' ? (
                    <div className="space-y-4">
                      {projectSessions.length > 0 ? (
                        projectSessions.map(session => (
                          <SessionCard key={session.id} session={session} />
                        ))
                      ) : (
                        <EmptyState 
                          icon={Calendar} 
                          title="No hay sesiones programadas" 
                          description="Tu asesor aún no ha agendado la próxima reunión de seguimiento."
                        />
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {projectActas.length > 0 ? (
                        projectActas.map(acta => (
                          <ActaCard key={acta.id} acta={acta} onClick={() => setSelectedActaId(acta.id)} />
                        ))
                      ) : (
                        <div className="col-span-full">
                          <EmptyState 
                            icon={FileText} 
                            title="Aún no hay actas registradas" 
                            description="Las actas aparecerán aquí una vez que completes tus sesiones con el asesor."
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div >
                {selectedActa && <ActaDetail acta={selectedActa} />}
              </div>
            )}
          </div>
        </PageWrapper>
      </main>

      {/* ─── RIGHT SIDEBAR ─── */}
      <aside className={cn(
        "w-full md:w-[280px] lg:w-[320px] shrink-0 bg-[var(--surface-base)] flex flex-col border-l border-[var(--border-subtle)] transition-all",
        isMobile && !showProjectList ? "hidden" : "flex"
      )}>
        <div className="p-5 lg:p-6 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isMobile && (
              <Button variant="ghost" size="sm" onClick={() => setShowProjectList(false)} className="p-0 h-8 w-8 rounded-full mr-1">
                <ChevronLeft size={20} />
              </Button>
            )}
            <h2 className="text-sm lg:text-base font-bold text-[var(--text-primary)] tracking-tight">Proyectos & Sesiones</h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6 custom-scrollbar-minimal flex flex-col gap-3">
          <h3 className="px-2 text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em] mb-1">Mis Proyectos</h3>
          {projects.map((project) => (
            <OptionImageCard 
              key={project.id}
              title={project.name}
              cover={<ProjectCover project={project} className="absolute inset-0 size-full rounded-none" />}
              isActive={selectedProjectId === project.id}
              onClick={() => {
                setSelectedProjectId(project.id);
                setSelectedActaId(null);
                if (isMobile) setShowProjectList(false);
              }}
              activeIndicatorColor="emerald"
            />
          ))}
        </div>
      </aside>
    </div>
  );
}


function SessionCard({ session }: { session: MentorSession }) {
  const href = meetingLink(session.meetingUrl);
  return (
    <Card className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
      <div className="min-w-0 space-y-2">
        <h3 className="break-words font-bold">{session.agenda}</h3>
        <p className="flex flex-wrap items-center gap-2 text-sm text-[var(--text-muted)]">
          <Clock size={16} aria-hidden="true" />
          {date.format(new Date(session.startsAt))} · {hour.format(new Date(session.startsAt))}–{hour.format(new Date(session.endsAt))} · {modalities[session.modality] ?? session.modality}
        </p>
      </div>
      {href && session.modality !== 'IN_PERSON' && (
        <a href={href} target="_blank" rel="noopener noreferrer" className="mentor-raised-action mentor-raised-action--navy inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--color-brand-500)] px-5 hover:brightness-125 text-sm font-bold text-[var(--text-inverse)]">
          Unirse a reunión <ExternalLink size={16} aria-hidden="true" />
        </a>
      )}
    </Card>
  );
}

function ActaCard({ acta, onClick }: { acta: MentorSession; onClick: () => void }) {
  return (
    <Card className="mentor-surface space-y-3 border border-[var(--border-subtle)] p-5">
      <p className="text-sm text-[var(--text-muted)]">{date.format(new Date(acta.startsAt))}</p>
      <h3 className="break-words font-bold">{acta.agenda}</h3>
      <Button type="button" variant="navy" size="sm" onClick={onClick}
        className="mentor-raised-action mentor-raised-action--navy min-h-10 normal-case tracking-normal">Ver acta</Button>
    </Card>
  );
}

function ActaDetail({ acta }: { acta: MentorSession }) {
  const documents = useProjectDocuments(acta.minutesDocumentId ? acta.projectId : null);
  const attachment = documents.documents.find(({ id }) => id === acta.minutesDocumentId);
  const href = attachment ? safeDocumentLink(attachment.fileUrl) : undefined;
  const sections = [
    { id: 'minutes', title: 'Acta', text: acta.minutesText },
    { id: 'attendees', title: 'Notas de asistencia', text: acta.attendeeNotes },
    { id: 'agreements', title: 'Acuerdos', text: acta.agreements },
    { id: 'commitments', title: 'Compromisos', text: acta.commitments },
    { id: 'follow-up', title: 'Fecha de seguimiento', text: acta.followUpDate },
  ].filter(({ text }) => text).map(({ id, title, text }) => ({
    id, title, content: <p className="whitespace-pre-wrap break-words">{text}</p>,
  }));

  return (
    <DocumentSheet title={acta.agenda} subtitle="Acta de asesoría" sections={sections}
      metadata={[
        { label: 'Fecha', value: date.format(new Date(acta.startsAt)) },
        { label: 'Hora y duración', value: `${hour.format(new Date(acta.startsAt))} · ${acta.durationMinutes} min` },
        { label: 'Modalidad', value: modalities[acta.modality] ?? acta.modality },
      ]}
      footer={acta.minutesDocumentId && (
        href && attachment ? (
          <Modal>
            <ModalTrigger asChild>
              <Button type="button" variant="navy"
                className="mentor-raised-action mentor-raised-action--navy normal-case tracking-normal">Abrir archivo del acta</Button>
            </ModalTrigger>
            <ModalContent>
              <ModalTitle className="pr-10">Archivo del acta</ModalTitle>
              <ModalDescription className="sr-only">Vista previa y descarga del documento adjunto.</ModalDescription>
              <div className="mt-3 min-h-0 overflow-y-auto">
                <AdminProjectDocumentViewer document={attachment} />
              </div>
            </ModalContent>
          </Modal>
        )
          : <p role="status">{documents.isLoading ? 'Cargando archivo…' : 'El archivo del acta no está disponible.'}</p>
      )}
    />
  );
}

function EmptyState({ icon: Icon, title, description }: { icon: typeof Calendar; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-base)] px-6 py-12 text-center">
      <Icon size={28} aria-hidden="true" className="text-[var(--text-muted)]" />
      <h3 className="font-bold">{title}</h3>
      <p className="text-sm text-[var(--text-muted)]">{description}</p>
    </div>
  );
}
