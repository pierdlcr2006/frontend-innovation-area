import { useLocation, useNavigate } from 'react-router-dom';
import { AdminProjectMentorModal } from '@presentation/components/admin/AdminProjectMentorModal';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { useEffect, useRef, useState } from 'react';
import { FolderKanban, ArrowRight, Users, GraduationCap, Map, Files, History, ChevronRight } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { ProjectStatusBadge, PROJECT_STATUS_OPTIONS } from '../../components/admin/AdminStatusBadge';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Loading } from '../../components/ui/Spinner';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useAdminProjects } from '../../hooks/admin/useAdminProjects';
import { AdminProjectTeamAssignmentModal } from '../../components/admin/AdminProjectTeamAssignmentModal';
import { AdminProjectTeamViewModal } from '../../components/admin/AdminProjectTeamViewModal';
import { AdminProjectTimelineModal } from '../../components/admin/AdminProjectTimelineModal';
import { Modal, ModalContent, ModalTitle, ModalDescription } from '@presentation/components/ui/Modal';
import { SegmentedTabs } from '@presentation/components/ui/SegmentedTabs';
import { useProjectAssignedTeam } from '@presentation/hooks/admin/useProjectAssignedTeam';
import { ProjectCover } from '@presentation/components/admin/ProjectCover';
import type { AdminProjectSummary } from '@domain';
import type { AdminProjectSearchParams } from '@application/dtos';

const CAMPUSES = [
  { value: 'all', label: 'Todas las sedes' },
  { value: 'LIMA', label: 'Lima' },
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];

const INNOVATION_LINES = [
  { value: 'all', label: 'Todas las líneas' },
  { value: 'SUSTAINABILITY', label: 'Sostenibilidad' },
  { value: 'INDUSTRY_4_0', label: 'Industria 4.0' },
  { value: 'EDTECH', label: 'Tecnología Educativa' },
  { value: 'ENTREPRENEURSHIP', label: 'Emprendimiento' },
  { value: 'SOCIAL_INNOVATION', label: 'Innovación Social' },
];

const PROJECT_STATUSES = [{ value: 'all', label: 'Todos los estados' }, ...PROJECT_STATUS_OPTIONS];

export function AdminProjectAssignmentsPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const initialProject = (state as { project?: AdminProjectSummary } | null)?.project;
  const [filters, setFilters] = useState<AdminProjectSearchParams>({
    page: 0,
    size: 8,
    sort: 'createdAt,desc',
    search: initialProject?.name,
  });

  const canInviteMentor = useAuthStore((state) => state.session?.user.permissions?.includes('PROJECT_MEMBER_MANAGE') ?? false);
  const [managingProject, setManagingProject] = useState<AdminProjectSummary | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const panelTrigger = useRef<HTMLButtonElement>(null);
  const [activeTab, setActiveTab] = useState<'assignment' | 'resources'>('assignment');
  const { assignedTeam, isLoading: loadingTeam, error: teamError } = useProjectAssignedTeam(managingProject, panelOpen);
  const [mentorProject, setMentorProject] = useState<AdminProjectSummary | null>(null);
  const [assigningProject, setAssigningProject] = useState<AdminProjectSummary | null>(null);
  const [viewingProjectTeam, setViewingProjectTeam] = useState<AdminProjectSummary | null>(null);
  const [viewingProjectTimeline, setViewingProjectTimeline] = useState<AdminProjectSummary | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const projects = useAdminProjects(filters);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handleOpenAssignModal = (project: AdminProjectSummary) => {
    setAssigningProject(project);
  };

  const handleOpenViewTeamModal = (project: AdminProjectSummary) => {
    setViewingProjectTeam(project);
  };

  const projectList = projects.page?.content ?? [];

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Asignación de proyectos', active: true },
      ]}
      className="pb-20 space-y-6"
    >
      {feedback && (
        <FeedbackAlert
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Toolbar for Search and Filtering */}
      <AdminToolbar
        search={{
          ariaLabel: 'Buscar proyectos',
          value: filters.search ?? '',
          placeholder: 'Buscar proyectos por nombre o resumen...',
          onChange: (search) => setFilters((current) => ({ ...current, search, page: 0 })),
        }}
        filters={[
          {
            ariaLabel: 'Filtrar por sede',
            value: filters.campusCode || 'all',
            placeholder: 'Sede',
            options: CAMPUSES,
            onChange: (value) =>
              setFilters((current) => ({
                ...current,
                campusCode: value === 'all' ? undefined : value,
                page: 0,
              })),
          },
          {
            ariaLabel: 'Filtrar por línea',
            value: filters.innovationLineCode || 'all',
            placeholder: 'Línea de innovación',
            options: INNOVATION_LINES,
            onChange: (value) =>
              setFilters((current) => ({
                ...current,
                innovationLineCode: value === 'all' ? undefined : value,
                page: 0,
              })),
          },
          {
            ariaLabel: 'Filtrar por estado',
            value: filters.status || 'all',
            placeholder: 'Estado',
            options: PROJECT_STATUSES,
            onChange: (value) =>
              setFilters((current) => ({
                ...current,
                status: value === 'all' ? undefined : value,
                page: 0,
              })),
          },
        ]}
      />

      {/* Grid of Projects */}
      <section className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {projects.isLoading ? (
          <Loading message="Cargando proyectos..." className="col-span-full py-20" />
        ) : projectList.length === 0 ? (
          <div className="md:col-span-2 xl:col-span-3 2xl:col-span-4">
            <AdminEmptyState
              icon={<FolderKanban size={24} aria-hidden="true" />}
              title="Sin proyectos encontrados"
              description="Ajusta la búsqueda o los filtros para encontrar un proyecto disponible."
              minHeightClassName="min-h-[320px]"
            />
          </div>
        ) : (
          projectList.map((project) => (
            <Card
              key={project.id}
              className="flex min-h-[200px] flex-col gap-[var(--space-3)] border-none p-[var(--space-4)] shadow-[0px_8px_30px_rgba(30,39,63,0.06)] transition-all hover:-translate-y-0.5 hover:shadow-[0px_12px_40px_rgba(30,39,63,0.12)] motion-reduce:hover:translate-y-0"
            >
              <ProjectCover project={project} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="line-clamp-2 text-[length:var(--text-lg)] font-black text-[var(--text-primary)] leading-6">
                    {project.name}
                  </h2>
                  <ProjectStatusBadge status={project.status} size="sm" />
                </div>

                {project.executiveSummary ? (
                  <p className="mt-2 line-clamp-3 text-[length:var(--text-xs)] font-semibold leading-5 text-[var(--text-muted)]">
                    {project.executiveSummary}
                  </p>
                ) : (
                  <p className="mt-2 text-[length:var(--text-xs)] font-semibold leading-5 text-[var(--text-disabled)] italic">
                    Sin resumen ejecutivo.
                  </p>
                )}

                <div className="mt-[var(--space-3)] flex flex-wrap gap-[var(--space-2)]">
                  {project.campusCode && (
                    <Badge variant="neutral" size="sm" appearance="soft">
                      {project.campusCode}
                    </Badge>
                  )}

                </div>
              </div>

              <Button type="button" variant="navy" size="sm"
                className="mentor-raised-action mentor-raised-action--navy mt-auto w-full normal-case tracking-normal"
                aria-haspopup="dialog"
                onClick={(event) => { panelTrigger.current = event.currentTarget; setActiveTab('assignment'); setManagingProject(project); setPanelOpen(true); }}>
                Gestionar asignación <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </Card>
          ))
        )}
      </section>

      {/* Pagination Footer */}
      <div className="flex flex-col gap-[var(--space-2)] border-t border-[var(--border-subtle)] pt-[var(--space-3)] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[length:var(--text-xs)] font-bold text-[var(--text-muted)]">
          {projects.page?.totalElements != null ? `${projects.page.totalElements} proyectos` : 'Cargando proyectos'}
        </p>
        <div className="flex gap-[var(--space-2)]">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={projects.page?.first ?? true}
            onClick={() =>
              setFilters((current) => ({
                ...current,
                page: Math.max((current.page ?? 0) - 1, 0),
              }))
            }
            className="min-h-11 px-4 normal-case tracking-normal"
          >
            Anterior
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={projects.page?.last ?? true}
            onClick={() =>
              setFilters((current) => ({
                ...current,
                page: (current.page ?? 0) + 1,
              }))
            }
            className="min-h-11 px-4 normal-case tracking-normal"
          >
            Siguiente
          </Button>
        </div>
      </div>

      {mentorProject && (
        <AdminProjectMentorModal
          project={mentorProject}
          onAssign={projects.assignMentor}
          onClose={() => setMentorProject(null)}
          onSuccess={() => {
            setMentorProject(null);
            setFeedback({ type: 'success', message: 'Invitación enviada. El docente puede responder desde Asignaciones.' });
          }}
        />
      )}

      {/* Team Assignment Modal */}
      <Modal open={panelOpen} onOpenChange={setPanelOpen}>
        <ModalContent placement="right" onEscapeKeyDown={() => setPanelOpen(false)} onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (panelTrigger.current?.isConnected && !document.querySelector('[role="dialog"][data-state="open"]')) {
            panelTrigger.current.focus();
          }
        }}>
          {managingProject && (
            <>
              <div className="relative shrink-0">
                <ProjectCover project={managingProject} className="h-44 rounded-none sm:h-56" />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-[var(--color-brand-900)] to-transparent p-5 sm:p-7">
                  <ModalTitle className="break-words text-left text-2xl font-bold text-[var(--text-inverse)]">{managingProject.name}</ModalTitle>
                  <ModalDescription className="sr-only">Gestionar asignación del proyecto</ModalDescription>
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-8 sm:px-7">
                <div className="border-b border-[var(--border-default)] pt-3">
                  <SegmentedTabs
                    ariaLabel="Gestión del proyecto"
                    className="rounded-none bg-transparent p-0 [&_[role=tab]]:rounded-none [&_[role=tab]]:border-b-2 [&_[role=tab]]:border-transparent [&_[role=tab]]:shadow-none [&_[aria-selected=true]]:border-[var(--color-brand-500)]"
                    value={activeTab}
                    onChange={setActiveTab}
                    options={[{ value: 'assignment', label: 'Asignación' }, { value: 'resources', label: 'Recursos' }]}
                  />
                </div>
                {activeTab === 'assignment' ? (
                  <div role="tabpanel" aria-label="Asignación">
                    <section className="border-b border-[var(--border-default)] py-5">
                      <h3 className="flex items-center gap-2 font-bold"><Users size={18} aria-hidden="true" /> Equipo</h3>
                      <p className="mt-2 text-sm text-[var(--text-muted)]" role="status">
                        {loadingTeam ? 'Consultando equipo…' : teamError ? 'No se pudo consultar el equipo.' : assignedTeam?.name ?? 'Sin equipo vinculado'}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button variant={assignedTeam ? 'ghost' : 'navy'} className="normal-case tracking-normal" onClick={() => {
                          if (assignedTeam) handleOpenViewTeamModal(managingProject);
                          else handleOpenAssignModal(managingProject);
                          setPanelOpen(false);
                        }}>{assignedTeam ? 'Ver equipo' : 'Vincular equipo'}</Button>
                        {!assignedTeam && <Button variant="ghost" className="normal-case tracking-normal" onClick={() => { handleOpenViewTeamModal(managingProject); setPanelOpen(false); }}>Ver equipo</Button>}
                      </div>
                    </section>
                    <section className="border-b border-[var(--border-default)] py-5">
                      <h3 className="flex items-center gap-2 font-bold"><GraduationCap size={18} aria-hidden="true" /> Asesoría</h3>
                      {canInviteMentor && <Button variant="ghost" className="mt-3 normal-case tracking-normal" onClick={() => { setMentorProject(managingProject); setPanelOpen(false); }}>Invitar asesor <ChevronRight size={16} aria-hidden="true" /></Button>}
                    </section>
                  </div>
                ) : (
                  <div role="tabpanel" aria-label="Recursos" className="divide-y divide-[var(--border-default)]">
                    {[
                      { label: 'Hoja de ruta', Icon: Map, action: () => navigate('/admin/projects/roadmap', { state: { project: managingProject } }) },
                      { label: 'Documentos', Icon: Files, action: () => navigate('/admin/projects/documents', { state: { project: managingProject } }) },
                      { label: 'Historial', Icon: History, action: () => { setViewingProjectTimeline(managingProject); setPanelOpen(false); } },
                    ].map(({ label, Icon, action }) => (
                      <Button key={label} variant="ghost" className="min-h-14 w-full justify-start rounded-none normal-case tracking-normal" onClick={action}>
                        <Icon size={18} aria-hidden="true" /> {label} <ChevronRight className="ml-auto" size={16} aria-hidden="true" />
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </ModalContent>
      </Modal>

      <AdminProjectTeamAssignmentModal
        open={Boolean(assigningProject)}
        onOpenChange={(open) => {
          if (!open) {
            setAssigningProject(null);
            projects.reload(); // Reload projects on modal close to reflect assignments
          }
        }}
        project={assigningProject}
      />

      {/* Team Detail View Modal */}
      <AdminProjectTeamViewModal
        open={Boolean(viewingProjectTeam)}
        onOpenChange={(open) => {
          if (!open) {
            setViewingProjectTeam(null);
            projects.reload(); // Reload on close to reflect unassignments
          }
        }}
        project={viewingProjectTeam}
      />

      {/* Project Timeline Modal */}
      <AdminProjectTimelineModal
        open={Boolean(viewingProjectTimeline)}
        onOpenChange={(open) => {
          if (!open) setViewingProjectTimeline(null);
        }}
        project={viewingProjectTimeline}
      />
    </PageWrapper>
  );
}
export default AdminProjectAssignmentsPage;
