import { useState } from 'react';
import { ChevronLeft, MessagesSquare } from 'lucide-react';
import { useMediaQuery } from 'react-responsive';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { ProjectCover } from '@presentation/components/admin/ProjectCover';
import { AdminEmptyState } from '@presentation/components/admin/AdminEmptyState';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { ProjectChatPanel } from '@presentation/components/projects/ProjectChatPanel';
import { Button } from '@presentation/components/ui/Button';
import { OptionImageCard } from '@presentation/components/ui/OptionImageCard';
import { SearchInput } from '@presentation/components/ui/SearchInput';
import { Skeleton } from '@presentation/components/ui/Skeleton';
import { useMyProjects } from '@presentation/hooks/projects/useMyProjects';
import { cn } from '@shared/utils';

export function TeamChatPage() {
  const userId = useAuthStore((state) => state.session?.user.id ?? '');
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const { projects, isLoading } = useMyProjects();
  const [selectedId, setSelectedId] = useState<string>();
  const [showProjects, setShowProjects] = useState(false);
  const [search, setSearch] = useState('');
  const activeProject = projects.find(({ id }) => id === selectedId) ?? projects[0];
  const query = search.trim().toLocaleLowerCase('es');
  const filtered = projects.filter(({ name }) => name.toLocaleLowerCase('es').includes(query));

  return (
    <PageWrapper fullWidth animateEntrance={false} className="h-full bg-[var(--surface-base)] [&>.content-section]:h-full"
      breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Comunicación', active: true }]}>
      {isLoading ? (
        <div className="p-5"><Skeleton className="h-48 w-full" /></div>
      ) : !activeProject ? (
        <AdminEmptyState icon={<MessagesSquare size={24} aria-hidden="true" />} title="Aún no tienes chats de proyectos"
          description="Tus conversaciones aparecerán aquí cuando formes parte de un proyecto." />
      ) : (
        <div className="flex h-full min-h-[24rem]">
          <section className={cn('flex min-w-0 flex-1 flex-col', isMobile && showProjects && 'hidden')}>
            <header className="flex shrink-0 items-center gap-3 border-b border-[var(--border-default)] p-4 md:px-6">
              <ProjectCover project={activeProject} className="size-11 shrink-0" />
              <h1 className="min-w-0 flex-1 break-words text-base font-bold md:text-lg">{activeProject.name}</h1>
              {isMobile && (
                <Button variant="outlined" size="sm" onClick={() => setShowProjects(true)} className="shrink-0 normal-case">
                  Chats
                </Button>
              )}
            </header>
            <div className="min-h-0 flex-1">
              <ProjectChatPanel key={activeProject.id} projectId={activeProject.id} currentUserId={userId}
                placeholder="Escribe un mensaje al equipo…" />
            </div>
          </section>

          <aside className={cn('flex min-h-0 w-full shrink-0 flex-col border-[var(--border-default)] md:w-72 md:border-l lg:w-80', isMobile && !showProjects && 'hidden')}>
            <div className="flex items-center gap-2 border-b border-[var(--border-default)] p-4">
              {isMobile && (
                <Button variant="ghost" size="sm" aria-label="Volver al chat" onClick={() => setShowProjects(false)} className="size-9 !p-0">
                  <ChevronLeft size={18} aria-hidden="true" />
                </Button>
              )}
              <h2 className="font-bold">Chats de los proyectos</h2>
            </div>
            <div className="p-4">
              <SearchInput aria-label="Buscar chat de proyecto" placeholder="Buscar chat de proyecto…" value={search}
                onChange={(event) => setSearch(event.target.value)} onClear={() => setSearch('')} />
            </div>
            <div className="min-h-0 space-y-3 overflow-y-auto px-4 pb-4 pt-1">
              {filtered.length ? filtered.map((project) => (
                <OptionImageCard
                  key={project.id}
                  title={project.name}
                  cover={<ProjectCover project={project} className="absolute inset-0 h-full w-full rounded-none" />}
                  isActive={project.id === activeProject.id}
                  activeIndicatorColor="var(--color-warning)"
                  className="[&_h3]:whitespace-normal [&_h3]:break-words [&_h3]:line-clamp-2"
                  onClick={() => { setSelectedId(project.id); setShowProjects(false); }}
                />
              )) : (
                <p className="py-3 text-sm text-[var(--text-muted)]">No se encontraron chats.</p>
              )}
            </div>
          </aside>
        </div>
      )}
    </PageWrapper>
  );
}
