import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { isMobileOnly } from 'react-device-detect';
import { useMediaQuery } from 'react-responsive';
import { GraduationCap } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { ProjectChatPanel } from '../../components/projects/ProjectChatPanel';
import { Skeleton } from '../../components/ui/Skeleton';
import { Avatar } from '@presentation/components/ui/Avatar';
import { useStudentResource } from '@presentation/hooks/participant/useStudentWorkspace';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { useMyProjects } from '../../hooks/projects/useMyProjects';

/**
 * AsesorChatPage — PAR-09
 * Conversación privada con el mentor del proyecto (GET/POST /projects/{id}/messages).
 */
export function AsesorChatPage() {
  const userId = useAuthStore((state) => state.session?.user.id ?? '');
  const { projects, isLoading } = useMyProjects();
  const [selected, setSelected] = useState('');
  const [params] = useSearchParams();
  const requested = params.get('proyecto');
  const projectId = projects.find(({ id }) => id === (selected || requested))?.id ?? projects[0]?.id ?? null;

  const wide = useMediaQuery({ minWidth: 1024 });
  const loadProject = useMemo(() => projectId
    ? (signal: AbortSignal) => container.projects.getById.execute(projectId, signal)
    : undefined, [projectId]);
  const detail = useStudentResource(loadProject);
  const mentor = detail.data?.members.find((member) => member.active && member.role === 'MENTOR');
  const initials = mentor?.fullName.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('');

  return (
    <PageWrapper fullWidth breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Comunicación', active: true }]}>
      {isLoading ? (
        <div className="p-4 sm:p-6"><Skeleton className="h-[320px] w-full" /></div>
      ) : !projectId ? (
        <AdminEmptyState icon={<GraduationCap size={30} />} title="Aún no tienes un proyecto" description="El chat con el asesor se habilita cuando tu proyecto tiene un mentor asignado." />
      ) : (
        <ProjectChatPanel key={projectId} projectId={projectId} currentUserId={userId}
          compact advisor={mentor && { id: mentor.userId, photoUrl: mentor.photoUrl }} collapseFiles={!wide || isMobileOnly} placeholder="Escribe un mensaje…"
          header={(
            <header className="flex shrink-0 items-center gap-3 border-b border-[var(--border-default)] px-4 py-3 sm:px-5">
              {initials ? <Avatar src={mentor?.photoUrl ?? undefined} fallback={initials} aria-hidden="true" /> : (
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--surface-subtle)]">
                  <GraduationCap size={20} aria-hidden="true" />
                </span>
              )}
              <div className="min-w-0">
                <h1 className="break-words text-lg font-bold">{mentor?.fullName || 'Asesor del proyecto'}</h1>
                {mentor?.fullName && <p className="text-sm text-[var(--text-muted)]">Asesor del proyecto</p>}
              </div>
            </header>
          )}
          projectPicker={(
            <AdminSelectField label="Proyecto" value={projectId} options={projects.map((p) => ({ value: p.id, label: p.name }))}
              onChange={setSelected} labelClassName="ml-0 text-base font-bold normal-case tracking-normal"
              triggerClassName="h-11 rounded-[var(--radius-md)] border border-[var(--border-default)] [box-shadow:none]!" />
          )}
        />
      )}
    </PageWrapper>
  );
}
