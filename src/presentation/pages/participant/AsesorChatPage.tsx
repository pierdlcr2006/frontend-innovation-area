import { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { ProjectChatPanel } from '../../components/projects/ProjectChatPanel';
import { Skeleton } from '../../components/ui/Skeleton';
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
  const projectId = selected || projects[0]?.id || null;

  return (
    <PageWrapper breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Chat con asesor', active: true }]}>
      <div className="flex min-h-0 flex-col gap-[var(--space-4)] pb-6">
        {isLoading ? (
          <Skeleton className="h-[320px] w-full" />
        ) : !projectId ? (
          <AdminEmptyState icon={<GraduationCap size={30} />} title="Aún no tienes un proyecto" description="El chat con el asesor se habilita cuando tu proyecto tiene un mentor asignado." />
        ) : (
          <>
            {projects.length > 1 && (
              <AdminSelectField label="Proyecto" value={projectId} options={projects.map((p) => ({ value: p.id, label: p.name }))} onChange={setSelected} />
            )}
            <div className="h-[70dvh] min-h-[420px] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)]">
              <ProjectChatPanel projectId={projectId} currentUserId={userId} placeholder="Escribe un mensaje al asesor..." />
            </div>
          </>
        )}
      </div>
    </PageWrapper>
  );
}
