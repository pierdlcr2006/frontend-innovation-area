import { useState } from 'react';
import { MessagesSquare } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { MentorProjectCover } from '@presentation/components/teacher/MentorProjectCover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@presentation/components/ui/Select';
import { ProjectChatPanel } from '../../components/projects/ProjectChatPanel';
import { Skeleton } from '../../components/ui/Skeleton';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { useMentorProjects } from '../../hooks/teacher/useMentorOverview';

export function TeacherChatPage() {
  const userId = useAuthStore((state) => state.session?.user.id ?? '');
  const { projects, isLoading } = useMentorProjects();
  const [selected, setSelected] = useState('');
  const project = projects.find(({ projectId }) => projectId === selected) ?? projects[0];

  return (
    <PageWrapper
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Mensajes', active: true }]}
      fullWidth
      className="flex h-full flex-col bg-[var(--sidebar-bg)] [&>.content-section]:flex [&>.content-section]:min-h-0 [&>.content-section]:flex-1 [&>.content-section]:flex-col"
    >
      <div className="flex min-h-0 flex-1 flex-col px-4 md:px-6 lg:px-8">
        {isLoading ? (
          <Skeleton className="h-[320px] w-full" />
        ) : !project ? (
          <AdminEmptyState icon={<MessagesSquare size={30} />} title="Sin conversaciones" description="Podrás conversar con el equipo cuando aceptes la mentoría de un proyecto." />
        ) : (
          <section
            aria-labelledby="mentor-chat-title"
            className="flex min-h-0 flex-1 flex-col"
          >
            <header className="flex shrink-0 flex-col gap-3 border-b border-[var(--border-default)] py-3 md:flex-row md:items-center md:justify-between md:py-4">
              <div className="flex min-w-0 items-center gap-3">
                <MentorProjectCover key={project.projectId} projectId={project.projectId} className="size-12 shrink-0 rounded-[var(--radius-md)]" />
                <div className="min-w-0">
                  <h1 id="mentor-chat-title" className="break-words font-semibold leading-tight text-[var(--text-primary)] md:text-lg">{project.projectName}</h1>
                  {project.teamName && <p className="mt-0.5 break-words text-sm text-[var(--text-secondary)]">{project.teamName}</p>}
                </div>
              </div>
              {projects.length > 1 && (
                <Select value={project.projectId} onValueChange={setSelected}>
                  <SelectTrigger aria-label="Proyecto" variant="ghost" className="h-11 gap-2 rounded-[var(--radius-md)] text-left [border:1px_solid_var(--border-default)] focus-visible:[outline:2px_solid_var(--border-brand)] [&>svg]:shrink-0 md:w-64 md:shrink-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-w-[var(--radix-select-trigger-width)]">
                    {projects.map(({ projectId, projectName }) => <SelectItem key={projectId} value={projectId}>{projectName}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
            </header>
            <div className="min-h-0 flex-1">
              <ProjectChatPanel
                key={project.projectId}
                projectId={project.projectId}
                currentUserId={userId}
                placeholder="Escribe un mensaje al equipo..."
                compact
              />
            </div>
          </section>
        )}
      </div>
    </PageWrapper>
  );
}
