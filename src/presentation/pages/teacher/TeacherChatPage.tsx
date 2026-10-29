import { useState } from 'react';
import { MessagesSquare } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { ProjectChatPanel } from '../../components/projects/ProjectChatPanel';
import { Skeleton } from '../../components/ui/Skeleton';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { useMentorProjects } from '../../hooks/teacher/useMentorOverview';

export function TeacherChatPage() {
  const userId = useAuthStore((state) => state.session?.user.id ?? '');
  const { projects, isLoading } = useMentorProjects();
  const [selected, setSelected] = useState('');
  const projectId = selected || projects[0]?.projectId || null;

  return (
    <PageWrapper breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Mensajes', active: true }]}>
      <div className="flex min-h-0 flex-col gap-[var(--space-4)] pb-6">
        {isLoading ? (
          <Skeleton className="h-[320px] w-full" />
        ) : !projectId ? (
          <AdminEmptyState icon={<MessagesSquare size={30} />} title="Sin conversaciones" description="Podrás conversar con el equipo cuando aceptes la mentoría de un proyecto." />
        ) : (
          <>
            {projects.length > 1 && (
              <AdminSelectField label="Proyecto" value={projectId} options={projects.map((p) => ({ value: p.projectId, label: p.projectName }))} onChange={setSelected} />
            )}
            <div className="h-[70dvh] min-h-[420px] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)]">
              <ProjectChatPanel projectId={projectId} currentUserId={userId} placeholder="Escribe un mensaje al equipo..." />
            </div>
          </>
        )}
      </div>
    </PageWrapper>
  );
}
